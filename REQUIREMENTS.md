# Requisitos verificables

- La solicitud acepta entre 15 y 100 símbolos únicos y parámetros genéticos válidos.
- Los datos se alinean por fechas comunes y contienen al menos 60 observaciones positivas y finitas.
- Los retornos son logarítmicos diarios; medias, varianzas y covarianzas se anualizan con 252 sesiones.
- Los pesos son no negativos y su suma queda a una tolerancia máxima de `1e-10` de uno.
- La configuración por defecto ejecuta 100 individuos durante 500 generaciones.
- La optimización maximiza Sharpe, conserva elitismo y devuelve historial, baseline, nube riesgo-retorno y metadatos.
- Yahoo Finance se intenta primero en Node.js; ante error se usa el CSV versionado y se devuelve una advertencia.
- Las fórmulas y los invariantes se verifican con Vitest y fast-check; el flujo principal se verifica con Playwright.

Cada requisito queda asociado a pruebas unitarias en `src/lib/**/*.test.ts`, validación de schemas, o pruebas E2E en `tests/e2e`.
