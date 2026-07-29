import { describe, expect, it } from "vitest";
import { annualizedCovariance, annualizedMeans } from "./statistics";
import { logarithmicReturns } from "./returns";
import { portfolioMetrics } from "./portfolio";

describe("finance engine", () => {
  it("calculates logarithmic returns and annualized means", () => {
    const returns = logarithmicReturns([
      [100, 200],
      [110, 220],
      [121, 242],
    ]);
    expect(returns[0][0]).toBeCloseTo(Math.log(1.1));
    expect(annualizedMeans(returns)[0]).toBeCloseTo(Math.log(1.1) * 252);
  });

  it("builds a symmetric sample covariance matrix", () => {
    const covariance = annualizedCovariance([
      [0.01, 0.02],
      [0.02, 0.01],
      [0.03, 0.04],
    ]);
    expect(covariance[0][1]).toBeCloseTo(covariance[1][0]);
    expect(covariance[0][0]).toBeGreaterThan(0);
  });

  it("returns zero Sharpe for zero volatility", () => {
    expect(portfolioMetrics([1], [0.1], [[0]], 0).sharpeRatio).toBe(0);
  });
});
