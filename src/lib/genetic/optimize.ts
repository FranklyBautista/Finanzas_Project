import type {
  GenerationStats,
  GeneticConfig,
  PortfolioIndividual,
} from "@/features/optimization/types";
import { normalizeWeights } from "./normalize";
import { seededRandom } from "./random";

type Evaluator = (weights: number[]) => Omit<PortfolioIndividual, "weights">;

export function optimizePortfolio(
  assetCount: number,
  config: GeneticConfig,
  evaluate: Evaluator,
) {
  const random = seededRandom(config.seed);
  const randomWeights = () =>
    normalizeWeights(Array.from({ length: assetCount }, () => random()));
  const score = (weights: number[]): PortfolioIndividual => ({
    weights,
    ...evaluate(weights),
  });
  const tournament = (population: PortfolioIndividual[]) => {
    let winner = population[Math.floor(random() * population.length)];
    for (let i = 1; i < config.tournamentSize; i++) {
      const candidate = population[Math.floor(random() * population.length)];
      if (candidate.fitness > winner.fitness) winner = candidate;
    }
    return winner;
  };
  let population = Array.from(
    { length: config.populationSize },
    randomWeights,
  ).map(score);
  let globalBest = population.reduce((best, item) =>
    item.fitness > best.fitness ? item : best,
  );
  const history: GenerationStats[] = [];
  for (let generation = 1; generation <= config.generations; generation++) {
    population.sort((a, b) => b.fitness - a.fitness);
    const fitnesses = population.map((item) => item.fitness);
    history.push({
      generation,
      bestFitness: population[0].fitness,
      averageFitness: fitnesses.reduce((a, b) => a + b, 0) / fitnesses.length,
      worstFitness: population.at(-1)?.fitness ?? 0,
      diversity:
        new Set(
          population.map((item) =>
            item.weights.map((w) => w.toFixed(6)).join(","),
          ),
        ).size / population.length,
    });
    if (population[0].fitness > globalBest.fitness) globalBest = population[0];
    const next = population.slice(0, config.eliteCount);
    while (next.length < config.populationSize) {
      const first = tournament(population);
      const second = tournament(population);
      let weights = first.weights.slice();
      if (random() < config.crossoverRate) {
        const alpha = random();
        weights = weights.map(
          (weight, i) => alpha * weight + (1 - alpha) * second.weights[i],
        );
      }
      weights = weights.map((weight) =>
        random() < config.mutationRate
          ? weight + (random() * 2 - 1) * config.mutationSigma
          : weight,
      );
      next.push(score(normalizeWeights(weights)));
    }
    population = next;
  }
  return { bestPortfolio: globalBest, generationHistory: history };
}
