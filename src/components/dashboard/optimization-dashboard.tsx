"use client";

import { useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { INITIAL_ASSETS } from "@/config/assets";
import {
  DEFAULT_GENETIC_CONFIG,
  DEFAULT_RISK_FREE_RATE,
} from "@/config/defaults";
import { requestOptimization } from "@/features/optimization/client";
import type {
  OptimizationRequest,
  OptimizationResult,
} from "@/features/optimization/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const defaultRequest: OptimizationRequest = {
  symbols: INITIAL_ASSETS.map((asset) => asset.symbol),
  startDate: "2025-01-01",
  endDate: "2025-12-31",
  annualRiskFreeRate: DEFAULT_RISK_FREE_RATE,
  genetic: { ...DEFAULT_GENETIC_CONFIG },
};
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

export function OptimizationDashboard() {
  const [input, setInput] = useState(defaultRequest);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const updateGenetic = (
    key: keyof OptimizationRequest["genetic"],
    value: number,
  ) =>
    setInput((current) => ({
      ...current,
      genetic: { ...current.genetic, [key]: value },
    }));
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (input.symbols.length < 15) {
      setError("Selecciona al menos 15 activos.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      setResult(await requestOptimization(input));
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo ejecutar la optimización.",
      );
    } finally {
      setLoading(false);
    }
  }
  function download(extension: "json" | "csv") {
    if (!result) return;
    const content =
      extension === "json"
        ? JSON.stringify(result, null, 2)
        : [
            "symbol,weight",
            ...result.bestPortfolio.weights.map(
              (weight, i) => `${input.symbols[i]},${weight}`,
            ),
          ].join("\n");
    const blob = new Blob([content], {
      type: extension === "json" ? "application/json" : "text/csv",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `portfolio-evolution.${extension}`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-6 py-10 sm:py-16">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl space-y-3">
          <p className="text-sm font-medium tracking-[0.24em] text-cyan-600 uppercase">
            Portfolio Evolution
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Evoluciona una cartera con datos reproducibles.
          </h1>
          <p className="text-muted-foreground text-lg leading-8">
            Optimiza el Índice de Sharpe con pesos largos, 100 individuos y 500
            generaciones.
          </p>
        </div>
        <a className="text-sm text-cyan-700 underline" href="/methodology">
          Ver metodología
        </a>
      </header>
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-2xl border bg-white p-5 shadow-sm lg:grid-cols-[1.4fr_1fr]"
      >
        <div>
          <h2 className="font-semibold">Configuración</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Cesta inicial: {input.symbols.length} activos. La selección mínima
            es 15.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-sm">
              Inicio
              <input
                className="mt-1 w-full rounded-lg border p-2"
                type="date"
                value={input.startDate}
                onChange={(e) =>
                  setInput({ ...input, startDate: e.target.value })
                }
              />
            </label>
            <label className="text-sm">
              Fin
              <input
                className="mt-1 w-full rounded-lg border p-2"
                type="date"
                value={input.endDate}
                onChange={(e) =>
                  setInput({ ...input, endDate: e.target.value })
                }
              />
            </label>
            <label className="text-sm">
              Tasa libre anual
              <input
                className="mt-1 w-full rounded-lg border p-2"
                type="number"
                step="0.001"
                value={input.annualRiskFreeRate}
                onChange={(e) =>
                  setInput({
                    ...input,
                    annualRiskFreeRate: Number(e.target.value),
                  })
                }
              />
            </label>
            <label className="text-sm">
              Semilla
              <input
                className="mt-1 w-full rounded-lg border p-2"
                type="number"
                value={input.genetic.seed}
                onChange={(e) => updateGenetic("seed", Number(e.target.value))}
              />
            </label>
          </div>
        </div>
        <div>
          <h2 className="font-semibold">Parámetros genéticos</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(
              [
                ["populationSize", "Población"],
                ["generations", "Generaciones"],
                ["mutationRate", "Mutación"],
                ["crossoverRate", "Cruce"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-sm">
                {label}
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  type="number"
                  min={
                    key === "populationSize"
                      ? 100
                      : key === "generations"
                        ? 500
                        : 0
                  }
                  max={
                    key === "populationSize"
                      ? 2000
                      : key === "generations"
                        ? 5000
                        : 1
                  }
                  step={key.includes("Rate") ? 0.05 : 1}
                  value={input.genetic[key]}
                  onChange={(e) => updateGenetic(key, Number(e.target.value))}
                />
              </label>
            ))}
          </div>
          <Button className="mt-4 w-full" disabled={loading}>
            {loading ? "Evolucionando…" : "Ejecutar optimización"}
          </Button>
        </div>
        {error && (
          <p className="text-sm text-red-600 lg:col-span-2" role="alert">
            {error}
          </p>
        )}
      </form>
      {result && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Sharpe", result.bestPortfolio.sharpeRatio.toFixed(3)],
              ["Rendimiento", percent(result.bestPortfolio.annualReturn)],
              ["Volatilidad", percent(result.bestPortfolio.annualVolatility)],
              ["Fuente", result.metadata.source.toUpperCase()],
            ].map(([label, value]) => (
              <Card key={label}>
                <CardHeader>
                  <CardTitle className="text-muted-foreground text-sm">
                    {label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">{value}</p>
                </CardContent>
              </Card>
            ))}
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Convergencia</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={result.generationHistory}>
                      <XAxis dataKey="generation" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="bestFitness"
                        stroke="#0891b2"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Espacio riesgo-retorno</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart>
                      <XAxis dataKey="annualVolatility" name="Volatilidad" />
                      <YAxis dataKey="annualReturn" name="Rendimiento" />
                      <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                      <Scatter
                        data={result.randomPortfolioCloud}
                        fill="#94a3b8"
                      />
                      <Scatter data={[result.bestPortfolio]} fill="#0891b2" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Asignación óptima</CardTitle>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => download("json")}
                >
                  JSON
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => download("csv")}
                >
                  CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-3">
                {result.bestPortfolio.weights.map((weight, index) => (
                  <div
                    key={input.symbols[index]}
                    className="flex justify-between border-b py-2 text-sm"
                  >
                    <span>{input.symbols[index]}</span>
                    <strong>{percent(weight)}</strong>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                Baseline equiponderada: Sharpe{" "}
                {result.baselinePortfolio.sharpeRatio.toFixed(3)} ·{" "}
                {result.metadata.observations} observaciones ·{" "}
                {result.metadata.executionTimeMs} ms
              </p>
              {result.warnings.map((warning) => (
                <p className="mt-2 text-sm text-amber-700" key={warning}>
                  {warning}
                </p>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}
