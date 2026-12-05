"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic.js";
import { prepareMonaco, toMonacoPath } from "./monaco-setup.js";
import { getTypeScriptLanguageService } from "./ts-language-service.js";
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
    ssr: false,
    loading: () => _jsx("div", { className: "code-editor-loading", children: "Loading editor..." })
});
const COMPLETION_TTL_MS = 15_000;
const COMPLETION_DEBOUNCE_MS = 220;
const toCompletionKind = (monaco, kind) => {
    switch (kind) {
        case "method":
            return monaco.languages.CompletionItemKind.Method;
        case "function":
            return monaco.languages.CompletionItemKind.Function;
        case "constructor":
            return monaco.languages.CompletionItemKind.Constructor;
        case "field":
            return monaco.languages.CompletionItemKind.Field;
        case "variable":
            return monaco.languages.CompletionItemKind.Variable;
        case "class":
            return monaco.languages.CompletionItemKind.Class;
        case "interface":
            return monaco.languages.CompletionItemKind.Interface;
        case "module":
            return monaco.languages.CompletionItemKind.Module;
        case "property":
            return monaco.languages.CompletionItemKind.Property;
        case "unit":
            return monaco.languages.CompletionItemKind.Unit;
        case "value":
            return monaco.languages.CompletionItemKind.Value;
        case "enum":
            return monaco.languages.CompletionItemKind.Enum;
        case "keyword":
            return monaco.languages.CompletionItemKind.Keyword;
        case "snippet":
            return monaco.languages.CompletionItemKind.Snippet;
        case "color":
            return monaco.languages.CompletionItemKind.Color;
        case "file":
            return monaco.languages.CompletionItemKind.File;
        case "reference":
            return monaco.languages.CompletionItemKind.Reference;
        default:
            return monaco.languages.CompletionItemKind.Text;
    }
};
export function CodeEditor({ path, value, onChange, language = "typescript", height = "28rem", ariaLabel, readOnly = false, theme = "dark", onSave, revealTarget, completionContext }) {
    const monacoRef = useRef(null);
    const editorRef = useRef(null);
    const decorationIdsRef = useRef([]);
    const completionContextRef = useRef(completionContext);
    const providerRef = useRef(null);
    const cacheRef = useRef(new Map());
    const inflightRef = useRef(new Map());
    const debounceRef = useRef({
        timer: null,
        resolve: null
    });
    const waitForDebounce = () => new Promise((resolve) => {
        if (debounceRef.current.timer) {
            window.clearTimeout(debounceRef.current.timer);
            debounceRef.current.resolve?.(false);
        }
        debounceRef.current.resolve = resolve;
        debounceRef.current.timer = window.setTimeout(() => {
            debounceRef.current.timer = null;
            debounceRef.current.resolve = null;
            resolve(true);
        }, COMPLETION_DEBOUNCE_MS);
    });
    const registerCompletionProvider = useCallback((monaco) => {
        providerRef.current?.dispose();
        if (readOnly || (language !== "typescript" && language !== "javascript")) {
            return;
        }
        providerRef.current = monaco.languages.registerCompletionItemProvider(language, {
            triggerCharacters: [".", "("],
            provideCompletionItems: async (model, position, context) => {
                const activeContext = completionContextRef.current;
                if (!activeContext?.enabled) {
                    return { suggestions: [] };
                }
                if (context.triggerKind === monaco.languages.CompletionTriggerKind.TriggerCharacter &&
                    ![".", "("].includes(context.triggerCharacter ?? "")) {
                    return { suggestions: [] };
                }
                const word = model.getWordUntilPosition(position);
                const lineContent = model.getLineContent(position.lineNumber);
                const linePrefix = lineContent.slice(0, position.column - 1);
                const lineSuffix = lineContent.slice(position.column - 1);
                const currentCode = model.getValue();
                const cursorOffset = model.getOffsetAt(position);
                const recentPrefix = currentCode.slice(Math.max(0, cursorOffset - 180), cursorOffset);
                if (context.triggerKind !== monaco.languages.CompletionTriggerKind.TriggerCharacter &&
                    recentPrefix.trim().length < 3) {
                    return { suggestions: [] };
                }
                const cacheKey = JSON.stringify([
                    activeContext.nodeId,
                    activeContext.retrievalQuery ?? "",
                    activeContext.retrievalDepth ?? 0,
                    context.triggerCharacter ?? "manual",
                    recentPrefix
                ]);
                const cached = cacheRef.current.get(cacheKey);
                if (cached && Date.now() - cached.createdAt < COMPLETION_TTL_MS) {
                    return { suggestions: cached.suggestions };
                }
                const inflight = inflightRef.current.get(cacheKey);
                if (inflight) {
                    return { suggestions: await inflight };
                }
                const shouldContinue = await waitForDebounce();
                if (!shouldContinue) {
                    return { suggestions: [] };
                }
                const completionPromise = (async () => {
                    try {
                        const response = await fetch("/api/code-completions", {
                            method: "POST",
                            headers: {
                                "content-type": "application/json"
                            },
                            body: JSON.stringify({
                                graph: activeContext.graph,
                                nodeId: activeContext.nodeId,
                                currentCode,
                                cursorOffset,
                                linePrefix,
                                lineSuffix,
                                triggerCharacter: context.triggerCharacter ?? undefined,
                                retrievalQuery: activeContext.retrievalQuery,
                                retrievalDepth: activeContext.retrievalDepth,
                                nvidiaApiKey: activeContext.nvidiaApiKey
                            })
                        });
                        if (!response.ok) {
                            return [];
                        }
                        const body = (await response.json());
                        const range = new monaco.Range(position.lineNumber, position.column - word.word.length, position.lineNumber, position.column);
                        return body.suggestions.map((suggestion) => ({
                            detail: suggestion.detail,
                            documentation: suggestion.documentation,
                            insertText: suggestion.insertText,
                            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                            kind: toCompletionKind(monaco, suggestion.kind),
                            label: suggestion.label,
                            range
                        }));
                    }
                    catch {
                        return [];
                    }
                })();
                inflightRef.current.set(cacheKey, completionPromise);
                try {
                    const suggestions = await completionPromise;
                    cacheRef.current.set(cacheKey, {
                        createdAt: Date.now(),
                        suggestions
                    });
                    return { suggestions };
                }
                finally {
                    inflightRef.current.delete(cacheKey);
                }
            }
        });
    }, [language, readOnly]);
    useEffect(() => {
        completionContextRef.current = completionContext;
    }, [completionContext]);
    useEffect(() => {
        if (monacoRef.current) {
            registerCompletionProvider(monacoRef.current);
        }
    }, [language, readOnly, registerCompletionProvider]);
    useEffect(() => {
        if (!monacoRef.current || (language !== "typescript" && language !== "javascript")) {
            return;
        }
        getTypeScriptLanguageService(monacoRef.current).upsertWorkspaceFile(path, value);
    }, [language, path, value]);
    useEffect(() => {
        if (!editorRef.current || !monacoRef.current || !revealTarget) {
            return;
        }
        const monaco = monacoRef.current;
        const editor = editorRef.current;
        const startColumn = Math.max(1, revealTarget.columnStart ?? 1);
        const endLineNumber = Math.max(revealTarget.endLineNumber ?? revealTarget.lineNumber, revealTarget.lineNumber);
        const endColumn = Math.max(revealTarget.columnEnd ?? (endLineNumber === revealTarget.lineNumber ? startColumn + 1 : 1), 1);
        const range = new monaco.Range(revealTarget.lineNumber, startColumn, endLineNumber, endColumn);
        editor.revealRangeInCenter(range);
        editor.setSelection(range);
        decorationIdsRef.current = editor.deltaDecorations(decorationIdsRef.current, [
            {
                range,
                options: {
                    className: "code-editor-highlight",
                    inlineClassName: "code-editor-highlight-inline",
                    isWholeLine: revealTarget.lineNumber === endLineNumber && startColumn === 1
                }
            }
        ]);
    }, [revealTarget]);
    useEffect(() => {
        const debounceState = debounceRef.current;
        return () => {
            providerRef.current?.dispose();
            if (editorRef.current) {
                decorationIdsRef.current = editorRef.current.deltaDecorations(decorationIdsRef.current, []);
            }
            if (debounceState.timer) {
                window.clearTimeout(debounceState.timer);
            }
            debounceState.resolve?.(false);
        };
    }, []);
    return (_jsxs("div", { className: "code-editor-shell", style: {
            height,
            minHeight: height === "100%" ? 0 : height
        }, children: [_jsx(MonacoEditor, { beforeMount: prepareMonaco, height: height, language: language, onMount: (editor, monaco) => {
                    monacoRef.current = monaco;
                    editorRef.current = editor;
                    getTypeScriptLanguageService(monaco).upsertWorkspaceFile(path, value);
                    registerCompletionProvider(monaco);
                    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
                        void onSave?.();
                    });
                }, onChange: (nextValue) => onChange(nextValue ?? ""), options: {
                    automaticLayout: true,
                    ariaLabel: ariaLabel ?? path,
                    fontFamily: "IBM Plex Mono, SFMono-Regular, SF Mono, monospace",
                    fontLigatures: true,
                    fontSize: 14,
                    lineNumbersMinChars: 3,
                    minimap: { enabled: false },
                    padding: { top: 16, bottom: 16 },
                    readOnly,
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    tabSize: 2,
                    wordWrap: "on"
                }, path: toMonacoPath(path), theme: theme === "dark" ? "vs-dark" : "vs-light", value: value }), _jsx("style", { dangerouslySetInnerHTML: { __html: `
        .code-editor-shell .code-editor-highlight {
          background: rgba(96, 165, 250, 0.18);
          border-left: 2px solid rgba(125, 211, 252, 0.8);
        }

        .code-editor-shell .code-editor-highlight-inline {
          background: rgba(96, 165, 250, 0.18);
          border-radius: 3px;
        }
      ` } })] }));
}
//# sourceMappingURL=code-editor.js.map