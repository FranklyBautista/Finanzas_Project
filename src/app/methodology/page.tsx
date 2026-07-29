export default function MethodologyPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl space-y-8 px-6 py-16">
      <div className="space-y-3">
        <p className="text-sm font-medium tracking-[0.24em] text-cyan-600 uppercase">
          Metodología
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          Cómo se construirá la optimización
        </h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          [
            "Datos",
            "Precios de cierre ajustado, fechas comunes y respaldo CSV.",
          ],
          [
            "Finanzas",
            "Retornos logarítmicos, covarianza anualizada y Sharpe.",
          ],
          [
            "Evolución",
            "Selección por torneo, cruce aritmético, mutación y elitismo.",
          ],
          [
            "Restricciones",
            "Pesos no negativos con suma igual a uno dentro de 1e-10.",
          ],
        ].map(([title, description]) => (
          <article
            key={title}
            className="bg-card rounded-2xl border p-6 shadow-sm"
          >
            <h2 className="font-semibold">{title}</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              {description}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
