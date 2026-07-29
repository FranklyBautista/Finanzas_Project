import { z } from "zod";

import { MINIMUM_SELECTION } from "@/config/assets";

export const geneticConfigSchema = z.object({
  populationSize: z.number().int().min(100).max(2_000),
  generations: z.number().int().min(500).max(5_000),
  tournamentSize: z.number().int().min(2).max(20),
  crossoverRate: z.number().min(0).max(1),
  mutationRate: z.number().min(0).max(1),
  mutationSigma: z.number().positive().max(1),
  eliteCount: z.number().int().min(1).max(100),
  seed: z.number().int(),
});

export const optimizationRequestSchema = z.object({
  symbols: z
    .array(
      z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z.-]{1,12}$/),
    )
    .min(MINIMUM_SELECTION)
    .max(100)
    .refine((symbols) => new Set(symbols).size === symbols.length, {
      message: "Los símbolos deben ser únicos.",
    }),
  startDate: z.string().date(),
  endDate: z.string().date(),
  annualRiskFreeRate: z.number().finite().min(-1).max(1),
  genetic: geneticConfigSchema,
});
