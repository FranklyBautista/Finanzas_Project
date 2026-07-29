export type MarketSource = "yahoo" | "csv";

export type PriceObservation = {
  date: string;
  adjustedClose: number;
};

export type MarketDataset = {
  symbols: string[];
  dates: string[];
  adjustedPrices: number[][];
  source: MarketSource;
  fetchedAt: string;
};

export type PortfolioIndividual = {
  weights: number[];
  fitness: number;
  annualReturn: number;
  annualVolatility: number;
  sharpeRatio: number;
};

export type GenerationStats = {
  generation: number;
  bestFitness: number;
  averageFitness: number;
  worstFitness: number;
  diversity: number;
};

export type GeneticConfig = {
  populationSize: number;
  generations: number;
  tournamentSize: number;
  crossoverRate: number;
  mutationRate: number;
  mutationSigma: number;
  eliteCount: number;
  seed: number;
};

export type OptimizationRequest = {
  symbols: string[];
  startDate: string;
  endDate: string;
  annualRiskFreeRate: number;
  genetic: GeneticConfig;
};

export type OptimizationResult = {
  bestPortfolio: PortfolioIndividual;
  generationHistory: GenerationStats[];
  baselinePortfolio: PortfolioIndividual;
  randomPortfolioCloud: Array<{
    annualReturn: number;
    annualVolatility: number;
    sharpeRatio: number;
  }>;
  metadata: {
    source: MarketSource;
    symbols: string[];
    observations: number;
    startDate: string;
    endDate: string;
    executionTimeMs: number;
    seed: number;
    fetchedAt: string;
  };
  warnings: string[];
};
