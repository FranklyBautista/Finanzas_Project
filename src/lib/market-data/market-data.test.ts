import { describe, expect, it } from "vitest";
import { CsvMarketDataProvider } from "./csv-provider";

describe("CSV market provider", () => {
  it("returns a rectangular dataset with common observations", async () => {
    const result = await new CsvMarketDataProvider().getAdjustedDailyPrices({
      symbols: ["AAPL", "MSFT", "NVDA"],
      startDate: "2025-01-01",
      endDate: "2025-12-31",
    });
    expect(result.adjustedPrices).toHaveLength(80);
    expect(result.adjustedPrices.every((row) => row.length === 3)).toBe(true);
    expect(result.source).toBe("csv");
  });
});
