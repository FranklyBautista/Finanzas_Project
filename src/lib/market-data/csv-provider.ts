import { readFile } from "node:fs/promises";
import path from "node:path";
import type { MarketDataset } from "@/features/optimization/types";
import type { MarketDataProvider, MarketDataQuery } from "./provider";
import { validateDataset } from "./clean";

export class CsvMarketDataProvider implements MarketDataProvider {
  async getAdjustedDailyPrices(input: MarketDataQuery): Promise<MarketDataset> {
    const content = await readFile(
      path.join(process.cwd(), "data/nasdaq-adjusted-prices.csv"),
      "utf8",
    );
    const lines = content
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split(",").map((value) => value.trim()));
    const header = lines.shift();
    if (!header || header[0] !== "date")
      throw new Error("CSV inválido: falta la columna date.");
    const indexes = input.symbols.map((symbol) => {
      const index = header.indexOf(symbol);
      if (index < 0) throw new Error(`El CSV no contiene ${symbol}.`);
      return index;
    });
    const rows = lines
      .filter((row) => row[0] >= input.startDate && row[0] <= input.endDate)
      .map((row) => ({
        date: row[0],
        prices: indexes.map((index) => Number(row[index])),
      }));
    return validateDataset({
      symbols: input.symbols,
      dates: rows.map((row) => row.date),
      adjustedPrices: rows.map((row) => row.prices),
      source: "csv",
      fetchedAt: new Date().toISOString(),
    });
  }
}
