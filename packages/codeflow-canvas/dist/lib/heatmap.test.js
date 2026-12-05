import { describe, expect, it } from "vitest";
import { computeHeatmap, heatColor, heatGlow } from "./heatmap.js";
import { makeGraph, makeNode } from "./test-fixtures.js";
const traced = (id, state, overrides = {}) => makeNode({
    id,
    name: id,
    ...overrides,
    traceState: {
        status: "idle",
        count: state.count,
        errors: state.errors,
        totalDurationMs: state.totalDurationMs,
        lastSpanIds: []
    }
});
describe("computeHeatmap", () => {
    it("returns no node metrics for an empty graph", () => {
        const heatmap = computeHeatmap(makeGraph());
        expect(heatmap.nodes).toEqual([]);
        expect(heatmap.maxCallCount).toBe(1);
        expect(heatmap.maxAvgDurationMs).toBe(1);
        expect(heatmap.maxErrorRate).toBe(Number.EPSILON);
    });
    it("treats a node without trace state as idle", () => {
        const heatmap = computeHeatmap(makeGraph({ nodes: [makeNode({ id: "a" })] }));
        expect(heatmap.nodes[0].callCount).toBe(0);
        expect(heatmap.nodes[0].errorCount).toBe(0);
        expect(heatmap.nodes[0].errorRate).toBe(0);
        expect(heatmap.nodes[0].avgDurationMs).toBe(0);
        expect(heatmap.nodes[0].totalDurationMs).toBe(0);
    });
    it("derives averages and error rates from the trace counters", () => {
        const heatmap = computeHeatmap(makeGraph({
            nodes: [traced("a", { count: 4, errors: 1, totalDurationMs: 200 })]
        }));
        const metric = heatmap.nodes[0];
        expect(metric.callCount).toBe(4);
        expect(metric.errorCount).toBe(1);
        expect(metric.errorRate).toBe(0.25);
        expect(metric.avgDurationMs).toBe(50);
        expect(metric.totalDurationMs).toBe(200);
    });
    it("reports zero averages and zero error rates when count is zero", () => {
        const heatmap = computeHeatmap(makeGraph({
            nodes: [traced("a", { count: 0, errors: 0, totalDurationMs: 120 })]
        }));
        expect(heatmap.nodes[0].avgDurationMs).toBe(0);
        expect(heatmap.nodes[0].errorRate).toBe(0);
    });
    it("normalizes latency, error and activity against the graph maxima", () => {
        const heatmap = computeHeatmap(makeGraph({
            nodes: [
                traced("slow", { count: 2, errors: 2, totalDurationMs: 400 }),
                traced("fast", { count: 4, errors: 0, totalDurationMs: 20 })
            ]
        }));
        expect(heatmap.maxCallCount).toBe(4);
        expect(heatmap.maxAvgDurationMs).toBe(200);
        expect(heatmap.maxErrorRate).toBe(1);
        const slow = heatmap.nodes.find((node) => node.nodeId === "slow");
        const fast = heatmap.nodes.find((node) => node.nodeId === "fast");
        expect(slow?.latencyIntensity).toBe(1);
        expect(slow?.errorIntensity).toBe(1);
        expect(fast?.latencyIntensity).toBe(0.025);
        expect(fast?.errorIntensity).toBe(0);
    });
    it("weights errors most heavily when combining the heat score", () => {
        const heatmap = computeHeatmap(makeGraph({
            nodes: [
                traced("errored", { count: 10, errors: 10, totalDurationMs: 10 }),
                traced("quiet", { count: 10, errors: 0, totalDurationMs: 1000 })
            ]
        }));
        const errored = heatmap.nodes.find((node) => node.nodeId === "errored");
        const quiet = heatmap.nodes.find((node) => node.nodeId === "quiet");
        expect(errored?.heatIntensity).toBeGreaterThan(quiet?.heatIntensity ?? 0);
        expect(errored?.heatIntensity).toBeCloseTo(0.5 + 0.35 * 0.01 + 0.15, 5);
    });
    it("clamps the heat score to one for a single fully-worst node", () => {
        const heatmap = computeHeatmap(makeGraph({
            nodes: [traced("hot", { count: 5, errors: 5, totalDurationMs: 500 })]
        }));
        expect(heatmap.nodes[0].latencyIntensity).toBe(1);
        expect(heatmap.nodes[0].errorIntensity).toBe(1);
        expect(heatmap.nodes[0].heatIntensity).toBe(1);
    });
    it("keeps the heat score at zero for an entirely idle graph", () => {
        const heatmap = computeHeatmap(makeGraph({
            nodes: [traced("a", { count: 0, errors: 0, totalDurationMs: 0 })]
        }));
        expect(heatmap.nodes[0].heatIntensity).toBe(0);
        expect(heatmap.nodes[0].latencyIntensity).toBe(0);
        expect(heatmap.nodes[0].errorIntensity).toBe(0);
    });
});
describe("heatColor", () => {
    it("returns a fully transparent colour for a zero intensity", () => {
        expect(heatColor(0)).toBe("rgba(240,253,244,0.0)");
    });
    it("returns the transparent colour for negative intensities", () => {
        expect(heatColor(-1)).toBe("rgba(240,253,244,0.0)");
    });
    it("uses the green band below 0.33", () => {
        expect(heatColor(0.165)).toBe("rgba(34,197,94,0.090)");
        expect(heatColor(0.329)).toBe("rgba(34,197,94,0.179)");
    });
    it("uses the amber band between 0.33 and 0.66", () => {
        expect(heatColor(0.33)).toBe("rgba(245,158,11,0.180)");
        expect(heatColor(0.5)).toBe("rgba(245,158,11,0.283)");
        expect(heatColor(0.659)).toBe("rgba(245,158,11,0.379)");
    });
    it("uses the red band from 0.66 upwards", () => {
        expect(heatColor(0.66)).toBe("rgba(239,68,68,0.220)");
        expect(heatColor(1)).toBe("rgba(239,68,68,0.480)");
    });
    it("does not clamp intensities above one", () => {
        expect(heatColor(1.5)).toBe("rgba(239,68,68,0.862)");
        expect(heatColor(2)).toBe("rgba(239,68,68,1.245)");
    });
    it("keeps the alpha value at three decimal places", () => {
        expect(heatColor(0.1234)).toMatch(/rgba\(34,197,94,\d\.\d{3}\)/);
    });
});
describe("heatGlow", () => {
    it("returns no glow for a zero intensity", () => {
        expect(heatGlow(0)).toBe("none");
    });
    it("returns no glow for negative intensities", () => {
        expect(heatGlow(-0.5)).toBe("none");
    });
    it("uses the green glow band below 0.33", () => {
        expect(heatGlow(0.165)).toBe("0 0 12px rgba(34,197,94,0.132)");
        expect(heatGlow(0.329)).toBe("0 0 16px rgba(34,197,94,0.263)");
    });
    it("uses the amber glow band between 0.33 and 0.66", () => {
        expect(heatGlow(0.33)).toBe("0 0 16px rgba(245,158,11,0.500)");
        expect(heatGlow(0.5)).toBe("0 0 30px rgba(245,158,11,0.706)");
        expect(heatGlow(0.659)).toBe("0 0 44px rgba(245,158,11,0.899)");
    });
    it("uses the red glow band from 0.66 upwards", () => {
        expect(heatGlow(0.66)).toBe("0 0 28px rgba(239,68,68,0.600)");
        expect(heatGlow(1)).toBe("0 0 60px rgba(239,68,68,0.980)");
    });
    it("does not clamp intensities above one", () => {
        expect(heatGlow(1.5)).toBe("0 0 107px rgba(239,68,68,1.539)");
        expect(heatGlow(2)).toBe("0 0 154px rgba(239,68,68,2.098)");
    });
    it("produces a css box-shadow string for positive intensities", () => {
        expect(heatGlow(0.8)).toMatch(/^0 0 \d+px rgba\(\d+,\d+,\d+,\d\.\d{3}\)$/);
    });
});
//# sourceMappingURL=heatmap.test.js.map