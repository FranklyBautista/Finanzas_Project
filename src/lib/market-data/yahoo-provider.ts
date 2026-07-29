import type { MarketDataset } from "@/features/optimization/types";
import type { MarketDataProvider, MarketDataQuery } from "./provider";
import { validateDataset } from "./clean";

export class YahooMarketDataProvider implements MarketDataProvider {
  async getAdjustedDailyPrices(input: MarketDataQuery): Promise<MarketDataset> {
    const { default: YahooFinance } = await import("yahoo-finance2");
    const yahoo = new YahooFinance();
    const results = await Promise.all(
      input.symbols.map((symbol) =>
        yahoo.chart(symbol, {
          period1: input.startDate,
          period2: input.endDate,
          interval: "1d",
        }),
      ),
    );
    const byDate = new Map<string, number[]>();
    results.forEach((result, assetIndex) =>
      result.quotes.forEach((quote) => {
        const adjusted = quote.adjclose ?? quote.close;
        if (adjusted == null) return;
        const date = new Date(quote.date).toISOString().slice(0, 10);
        const row =
          byDate.get(date) ?? Array(input.symbols.length).fill(Number.NaN);
        row[assetIndex] = adjusted;
        byDate.set(date, row);
      }),
    );
    const rows = [...byDate.entries()]
      .filter(([, row]) => row.every(Number.isFinite))
      .sort(([a], [b]) => a.localeCompare(b));
    return validateDataset({
      symbols: input.symbols,
      dates: rows.map(([date]) => date),
      adjustedPrices: rows.map(([, row]) => row),
      source: "yahoo",
      fetchedAt: new Date().toISOString(),
    });
  }
}
