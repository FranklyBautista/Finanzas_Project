import type { MarketDataset } from "@/features/optimization/types";
import type { MarketDataQuery } from "./provider";
import { CsvMarketDataProvider } from "./csv-provider";
import { YahooMarketDataProvider } from "./yahoo-provider";

export async function getMarketData(
  input: MarketDataQuery,
): Promise<{ dataset: MarketDataset; warnings: string[] }> {
  try {
    return {
      dataset: await new YahooMarketDataProvider().getAdjustedDailyPrices(
        input,
      ),
      warnings: [],
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "error desconocido";
    return {
      dataset: await new CsvMarketDataProvider().getAdjustedDailyPrices(input),
      warnings: [
        `Yahoo Finance no disponible (${reason}); se utilizó el CSV reproducible.`,
      ],
    };
  }
}
