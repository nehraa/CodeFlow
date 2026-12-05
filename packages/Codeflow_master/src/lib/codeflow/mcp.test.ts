import { describe, expect, it, jest } from '@jest/globals';

import { getMCPServer } from './mcp';
import type { ToolDefinition } from '@/types/codeflow-mcp';

const makeTool = (name: string, handler: ToolDefinition['handler'] = async () => 'ok'): ToolDefinition => ({
  name,
  description: `tool ${name}`,
  inputSchema: { type: 'object', properties: {} },
  handler,
});

describe('getMCPServer', () => {
  it('returns the same server instance on every call', () => {
    const first = getMCPServer();
    const second = getMCPServer();

    expect(first).toBe(second);
  });

  describe('built in tools', () => {
    it('registers the codeflow_analyze tool', () => {
      const server = getMCPServer();

      expect(server.getTool('codeflow_analyze')).toBeDefined();
    });

    it('registers the codeflow_blueprint tool', () => {
      const server = getMCPServer();

      expect(server.getTool('codeflow_blueprint')).toBeDefined();
    });

    it('registers the codeflow_checkpoint tool', () => {
      const server = getMCPServer();

      expect(server.getTool('codeflow_checkpoint')).toBeDefined();
    });

    it('registers the codeflow_export tool', () => {
      const server = getMCPServer();

      expect(server.getTool('codeflow_export')).toBeDefined();
    });

    it('gives every built in tool a description and an input schema', () => {
      const server = getMCPServer();

      for (const tool of server.listTools()) {
        expect(tool.description.length).toBeGreaterThan(0);
        expect(tool.inputSchema).toBeDefined();
      }
    });
  });

  describe('registerTool', () => {
    it('adds the tool to the registry', () => {
      const server = getMCPServer();
      const tool = makeTool('custom_tool');

      server.registerTool(tool);

      expect(server.getTool('custom_tool')).toBe(tool);
    });

    it('replaces an existing tool with the same name', () => {
      const server = getMCPServer();
      server.registerTool(makeTool('replaced_tool'));
      const replacement = makeTool('replaced_tool');

      server.registerTool(replacement);

      expect(server.getTool('replaced_tool')).toBe(replacement);
      expect(server.listTools().filter((t) => t.name === 'replaced_tool')).toHaveLength(1);
    });
  });

  describe('unregisterTool', () => {
    it('removes the tool from the registry', () => {
      const server = getMCPServer();
      server.registerTool(makeTool('temporary_tool'));

      server.unregisterTool('temporary_tool');

      expect(server.getTool('temporary_tool')).toBeUndefined();
    });

    it('does nothing for an unknown tool', () => {
      const server = getMCPServer();

      expect(() => server.unregisterTool('never_registered')).not.toThrow();
    });
  });

  describe('listTools', () => {
    it('includes a newly registered tool', () => {
      const server = getMCPServer();
      server.registerTool(makeTool('listed_tool'));

      expect(server.listTools().map((t) => t.name)).toContain('listed_tool');
    });
  });

  describe('executeTool', () => {
    it('returns the result of the tool handler', async () => {
      const server = getMCPServer();
      server.registerTool(makeTool('echo_tool', async (value: string) => `echo:${value}`));

      const result = await server.executeTool('echo_tool', ['hello']);

      expect(result).toBe('echo:hello');
    });

    it('spreads the argument array into the handler', async () => {
      const server = getMCPServer();
      const handler = jest.fn(async () => 'done');
      server.registerTool(makeTool('spread_tool', handler));

      await server.executeTool('spread_tool', ['a', 'b']);

      expect(handler).toHaveBeenCalledWith('a', 'b');
    });

    it('rejects when the tool is not registered', async () => {
      const server = getMCPServer();

      await expect(server.executeTool('missing_tool', [])).rejects.toThrow(/Tool not found: missing_tool/);
    });

    it('propagates an error thrown by the tool handler', async () => {
      const server = getMCPServer();
      server.registerTool(
        makeTool('failing_tool', async () => {
          throw new Error('handler exploded');
        })
      );

      await expect(server.executeTool('failing_tool', [])).rejects.toThrow('handler exploded');
    });
  });

  describe('registerAgent', () => {
    it('adds the agent to the registered agent list', () => {
      const server = getMCPServer();

      server.registerAgent('agent-alpha');

      expect(server.getConfig().registeredAgents).toContain('agent-alpha');
    });

    it('does not add the same agent twice', () => {
      const server = getMCPServer();
      server.registerAgent('agent-beta');

      server.registerAgent('agent-beta');

      const matches = server.getConfig().registeredAgents.filter((a) => a === 'agent-beta');
      expect(matches).toHaveLength(1);
    });
  });

  describe('unregisterAgent', () => {
    it('removes the agent from the registered agent list', () => {
      const server = getMCPServer();
      server.registerAgent('agent-gamma');

      server.unregisterAgent('agent-gamma');

      expect(server.getConfig().registeredAgents).not.toContain('agent-gamma');
    });

    it('does nothing for an unknown agent', () => {
      const server = getMCPServer();

      expect(() => server.unregisterAgent('never_registered')).not.toThrow();
    });
  });

  describe('getConfig', () => {
    it('exposes the tool registry', () => {
      const server = getMCPServer();

      expect(server.getConfig().tools).toBeInstanceOf(Map);
    });

    it('has no permissions configured by default', () => {
      const server = getMCPServer();

      expect(server.getConfig().permissions).toBeUndefined();
    });
  });
});
