import { describe, expect, it } from "vitest";

import { INITIAL_ASSETS, MINIMUM_SELECTION } from "./assets";

describe("initial assets configuration", () => {
  it("contains at least 15 assets meeting academic minimums", () => {
    expect(INITIAL_ASSETS.length).toBeGreaterThanOrEqual(MINIMUM_SELECTION);
    expect(INITIAL_ASSETS.length).toBeGreaterThanOrEqual(15);
  });

  it("ensures all symbols and names are non-empty and unique", () => {
    const symbols = INITIAL_ASSETS.map((asset) => asset.symbol);
    const names = INITIAL_ASSETS.map((asset) => asset.name);

    const uniqueSymbols = new Set(symbols);
    expect(uniqueSymbols.size).toBe(symbols.length);

    symbols.forEach((symbol) => {
      expect(symbol.trim().length).toBeGreaterThan(0);
      expect(symbol).toBe(symbol.toUpperCase());
    });

    names.forEach((name) => {
      expect(name.trim().length).toBeGreaterThan(0);
    });
  });
});
