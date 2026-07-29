export const TRADING_DAYS_PER_YEAR = 252;
export const WEIGHT_SUM_TOLERANCE = 1e-10;
export const MINIMUM_COMMON_OBSERVATIONS = 60;

export const DEFAULT_GENETIC_CONFIG = {
  populationSize: 100,
  generations: 500,
  tournamentSize: 3,
  crossoverRate: 0.9,
  mutationRate: 0.1,
  mutationSigma: 0.05,
  eliteCount: 2,
  seed: 2026,
} as const;

export const DEFAULT_RISK_FREE_RATE = 0;
