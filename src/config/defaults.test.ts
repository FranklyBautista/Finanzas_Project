import { describe, expect, it } from "vitest";

import { DEFAULT_GENETIC_CONFIG, WEIGHT_SUM_TOLERANCE } from "./defaults";

describe("optimization defaults", () => {
  it("preserves the academic minimums", () => {
    expect(DEFAULT_GENETIC_CONFIG.populationSize).toBeGreaterThanOrEqual(100);
    expect(DEFAULT_GENETIC_CONFIG.generations).toBeGreaterThanOrEqual(500);
    expect(WEIGHT_SUM_TOLERANCE).toBe(1e-10);
  });
});
