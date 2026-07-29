import type { MarketDataset } from "@/features/optimization/types";

export type MarketDataQuery = {
  symbols: string[];
  startDate: string;
  endDate: string;
};

export interface MarketDataProvider {
  getAdjustedDailyPrices(input: MarketDataQuery): Promise<MarketDataset>;
}
