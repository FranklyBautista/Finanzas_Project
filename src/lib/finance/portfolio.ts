export type PortfolioMetrics = {
  annualReturn: number;
  annualVolatility: number;
  sharpeRatio: number;
};

export function portfolioMetrics(
  weights: number[],
  means: number[],
  covariance: number[][],
  riskFreeRate: number,
): PortfolioMetrics {
  const annualReturn = weights.reduce(
    (sum, weight, i) => sum + weight * means[i],
    0,
  );
  const variance = weights.reduce(
    (sum, weight, i) =>
      sum +
      weights.reduce(
        (inner, other, j) => inner + weight * other * covariance[i][j],
        0,
      ),
    0,
  );
  const annualVolatility = Math.sqrt(Math.max(0, variance));
  const sharpeRatio =
    annualVolatility > 0 ? (annualReturn - riskFreeRate) / annualVolatility : 0;
  return { annualReturn, annualVolatility, sharpeRatio };
}

export function equalWeightPortfolio(
  assetCount: number,
  means: number[],
  covariance: number[][],
  riskFreeRate: number,
) {
  return portfolioMetrics(
    Array(assetCount).fill(1 / assetCount),
    means,
    covariance,
    riskFreeRate,
  );
}
