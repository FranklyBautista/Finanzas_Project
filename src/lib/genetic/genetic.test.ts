import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { normalizeWeights } from "./normalize";
import { optimizePortfolio } from "./optimize";
import { DEFAULT_GENETIC_CONFIG } from "@/config/defaults";

describe("genetic engine", () => {
  it("normalizes arbitrary finite weights into a feasible chromosome", () => {
    fc.assert(
      fc.property(
        fc.array(fc.float({ min: -10, max: 10, noNaN: true }), {
          minLength: 2,
          maxLength: 20,
        }),
        (weights) => {
          const normalized = normalizeWeights(weights);
          expect(normalized.every((weight) => weight >= 0)).toBe(true);
          expect(
            normalized.reduce((sum, weight) => sum + weight, 0),
          ).toBeCloseTo(1, 10);
        },
      ),
    );
  });

  it("is reproducible for the same seed", () => {
    const config = {
      ...DEFAULT_GENETIC_CONFIG,
      populationSize: 100,
      generations: 500,
    };
    const evaluate = (weights: number[]) => ({
      fitness: weights[0],
      annualReturn: weights[0],
      annualVolatility: 1,
      sharpeRatio: weights[0],
    });
    expect(optimizePortfolio(15, config, evaluate)).toEqual(
      optimizePortfolio(15, config, evaluate),
    );
  });
});
