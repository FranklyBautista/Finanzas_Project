# Portfolio Evolution

Aplicación académica para optimizar una cartera long-only de activos del NASDAQ-100 mediante un algoritmo genético que maximiza el Índice de Sharpe.

## Estado del proyecto

La vertical principal está implementada: datos Yahoo con fallback CSV, motor financiero, algoritmo genético semillado, API `/api/optimize` y dashboard responsive. El estado operativo detallado está en [`TASKS.md`](./TASKS.md).

## Stack

- Next.js 16 con App Router, TypeScript estricto y runtime Node.js.
- Tailwind CSS 4 y shadcn/ui sobre Radix.
- Zod para contratos y validación.
- Recharts para visualizaciones.
- yahoo-finance2 con proveedor CSV de respaldo.
- Vitest, fast-check y Playwright para pruebas.
- pnpm como gestor de paquetes.

## Comandos

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

## Arquitectura

La interfaz vive en `src/app` y `src/components`. La lógica de dominio permanecerá desacoplada en `src/lib/finance` y `src/lib/genetic`. El acceso a datos de mercado se encapsula en `src/lib/market-data`; las rutas HTTP están en `src/app/api`.

## Datos y entorno

El proveedor principal de mercado se ejecuta exclusivamente en el servidor. El CSV contiene 15 símbolos y 80 observaciones comunes. La API intenta Yahoo Finance primero; cuando falla, añade una advertencia indicando el motivo y la fuente CSV. Para una ejecución reproducible se puede usar la semilla `2026` y el rango `2025-01-01` a `2025-12-31`.

## Fórmulas

Se calculan retornos `ln(P_t / P_{t-1})`, medias y covarianzas muestrales anualizadas por 252 sesiones. Para pesos `w`, el rendimiento es `w·μ`, la volatilidad es `sqrt(wᵀΣw)` y Sharpe es `(rendimiento - tasa libre) / volatilidad`. El algoritmo usa torneo, cruce aritmético, mutación, normalización y elitismo; todos los cromosomas son long-only y suman uno dentro de `1e-10`.

## Entregables Académicos

- **Informe de Desarrollo (40%):** Documento formal con desarrollo teórico, modelo matemático, fórmulas, especificaciones del algoritmo genético y resultados experimentales en [`INFORME_DE_DESARROLLO.md`](./INFORME_DE_DESARROLLO.md).
- **Material de Defensa (60%):** Guía de preguntas y respuestas frecuentes para la exposición oral en Google Meet incluida en el informe.

No se incluyen autenticación, base de datos, ventas en corto ni trading real.

