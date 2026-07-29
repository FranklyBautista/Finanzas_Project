import { TRADING_DAYS_PER_YEAR } from "@/config/defaults";

export function annualizedMeans(returns: number[][]): number[] {
  const n = returns.length;
  const assets = returns[0]?.length ?? 0;
  return Array.from({ length: assets }, (_, j) =>
    n === 0
      ? 0
      : (returns.reduce((sum, row) => sum + row[j], 0) / n) *
        TRADING_DAYS_PER_YEAR,
  );
}

export function annualizedCovariance(returns: number[][]): number[][] {
  const n = returns.length;
  const assets = returns[0]?.length ?? 0;
  const means = annualizedMeans(returns).map(
    (value) => value / TRADING_DAYS_PER_YEAR,
  );
  return Array.from({ length: assets }, (_, i) =>
    Array.from({ length: assets }, (_, j) => {
      if (n < 2) return 0;
      const covariance =
        returns.reduce(
          (sum, row) => sum + (row[i] - means[i]) * (row[j] - means[j]),
          0,
        ) /
        (n - 1);
      return covariance * TRADING_DAYS_PER_YEAR;
    }),
  );
}
