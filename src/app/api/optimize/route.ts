import { optimizationRequestSchema } from "@/features/optimization/schemas";
import { getMarketData } from "@/lib/market-data/service";
import { logarithmicReturns } from "@/lib/finance/returns";
import {
  annualizedCovariance,
  annualizedMeans,
} from "@/lib/finance/statistics";
import {
  equalWeightPortfolio,
  portfolioMetrics,
} from "@/lib/finance/portfolio";
import { optimizePortfolio } from "@/lib/genetic/optimize";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const body: unknown = await request.json();
  const parsed = optimizationRequestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      {
        error: "INVALID_REQUEST",
        message: "La configuración de optimización no es válida.",
        issues: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  const started = performance.now();
  try {
    const input = parsed.data;
    const { dataset, warnings } = await getMarketData(input);
    const returns = logarithmicReturns(dataset.adjustedPrices);
    const means = annualizedMeans(returns);
    const covariance = annualizedCovariance(returns);
    const evaluate = (weights: number[]) => {
      const metrics = portfolioMetrics(
        weights,
        means,
        covariance,
        input.annualRiskFreeRate,
      );
      return {
        ...metrics,
        fitness: Number.isFinite(metrics.sharpeRatio)
          ? metrics.sharpeRatio
          : -Infinity,
      };
    };
    const optimized = optimizePortfolio(
      input.symbols.length,
      input.genetic,
      evaluate,
    );
    const baselineMetrics = equalWeightPortfolio(
      input.symbols.length,
      means,
      covariance,
      input.annualRiskFreeRate,
    );
    const randomPortfolioCloud = Array.from({ length: 100 }, (_, index) => {
      const weights = Array.from(
        { length: input.symbols.length },
        (_, i) => ((index * 17 + i * 31) % 97) + 1,
      );
      const total = weights.reduce((a, b) => a + b, 0);
      return portfolioMetrics(
        weights.map((weight) => weight / total),
        means,
        covariance,
        input.annualRiskFreeRate,
      );
    });
    return Response.json({
      ...optimized,
      baselinePortfolio: {
        weights: Array(input.symbols.length).fill(1 / input.symbols.length),
        ...baselineMetrics,
        fitness: baselineMetrics.sharpeRatio,
      },
      randomPortfolioCloud,
      metadata: {
        source: dataset.source,
        symbols: dataset.symbols,
        observations: dataset.dates.length,
        startDate: dataset.dates[0],
        endDate: dataset.dates.at(-1),
        executionTimeMs: Math.round(performance.now() - started),
        seed: input.genetic.seed,
        fetchedAt: dataset.fetchedAt,
      },
      warnings,
    });
  } catch (error) {
    return Response.json(
      {
        error: "OPTIMIZATION_FAILED",
        message:
          error instanceof Error
            ? error.message
            : "No se pudo completar la optimización.",
      },
      { status: 422 },
    );
  }
}
