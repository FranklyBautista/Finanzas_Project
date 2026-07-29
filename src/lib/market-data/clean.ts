import type { MarketDataset } from "@/features/optimization/types";
import { MINIMUM_COMMON_OBSERVATIONS } from "@/config/defaults";

export function validateDataset(dataset: MarketDataset): MarketDataset {
  if (
    dataset.symbols.length < 1 ||
    dataset.dates.length < MINIMUM_COMMON_OBSERVATIONS
  )
    throw new Error(
      `Se requieren al menos ${MINIMUM_COMMON_OBSERVATIONS} observaciones comunes.`,
    );
  if (
    dataset.adjustedPrices.length !== dataset.dates.length ||
    dataset.adjustedPrices.some(
      (row) =>
        row.length !== dataset.symbols.length ||
        row.some((value) => !Number.isFinite(value) || value <= 0),
    )
  )
    throw new Error(
      "Los datos de mercado no forman una matriz válida de precios positivos.",
    );
  return dataset;
}
