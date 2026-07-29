import { WEIGHT_SUM_TOLERANCE } from "@/config/defaults";

export function normalizeWeights(weights: number[]): number[] {
  const nonNegative = weights.map((weight) =>
    Number.isFinite(weight) ? Math.max(0, weight) : 0,
  );
  const total = nonNegative.reduce((sum, weight) => sum + weight, 0);
  if (total <= WEIGHT_SUM_TOLERANCE)
    return Array(weights.length).fill(1 / weights.length);
  const normalized = nonNegative.map((weight) => weight / total);
  const lastIndex = normalized.length - 1;
  const sumBeforeLast = normalized.slice(0, lastIndex).reduce((sum, weight) => sum + weight, 0);
  normalized[lastIndex] = Math.max(0, 1 - sumBeforeLast);
  const normalizedTotal = normalized.reduce((sum, weight) => sum + weight, 0);
  return normalized.map((weight) => weight / normalizedTotal);
}
