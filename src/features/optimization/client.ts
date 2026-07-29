import type { OptimizationRequest, OptimizationResult } from "./types";

export async function requestOptimization(
  input: OptimizationRequest,
): Promise<OptimizationResult> {
  const response = await fetch("/api/optimize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("No se pudo ejecutar la optimización.");
  }

  return (await response.json()) as OptimizationResult;
}
