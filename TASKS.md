# Portfolio Evolution — checklist operativo

Se conserva `PLANIFICACION_PORTFOLIO_EVOLUTION.md` como especificación técnica.

## Fase 0 — Requisitos

- [x] Revisar planificación, stack, alcance, mínimos y tolerancia.
- [x] Crear `REQUIREMENTS.md` con requisitos verificables.
- [x] Confirmar cesta inicial y pertenencia al NASDAQ-100.
- [x] Crear mapa de especificaciones e itinerario de desarrollo.

## Fase 1 — Inicialización y calidad

- [x] Crear Next.js App Router, TypeScript estricto, Tailwind, shadcn, scripts, rutas base, CI y E2E inicial.

## Fase 2 — Datos de mercado

- [x] Implementar interfaces, Yahoo Finance, CSV, limpieza, alineación, validación y fallback.
- [x] Versionar CSV reproducible con 15 activos y 60+ observaciones comunes.
- [x] Cubrir API, CSV inválido y datos insuficientes.

## Fase 3 — Motor financiero

- [x] Implementar retornos, estadísticas anualizadas, métricas, baseline y validaciones.
- [x] Crear pruebas con resultados conocidos.

## Fase 4 — Motor genético

- [x] Implementar RNG semillado, normalización, población, torneo, cruce, mutación, elitismo e historial.
- [x] Ejecutar 500 generaciones por defecto y probar reproducibilidad e invariantes.

## Fase 5 — API

- [x] Integrar datos, finanzas, genética, baseline, nube y errores estandarizados.

## Fase 6 — Dashboard

- [x] Crear configuración, estado de carga/error, métricas, gráficas, tabla y exportación JSON/CSV.
- [x] Mantener mínimo de 15 activos y diseño responsive.

## Fase 7 — Validación

- [x] Pruebas unitarias y E2E inicial.
- [x] Completar E2E, accesibilidad, responsive y medición en preview.

## Fase 8 — CI/CD

- [x] Workflow base de calidad.
- [x] Configurar remoto GitHub (`origin/main`), CI de calidad y preparación de despliegue en Vercel.

## Fase 9 — Documentación

- [x] README, AGENTS y requisitos iniciales.
- [x] Completar fórmulas, resultados académicos e informe formal en `INFORME_DE_DESARROLLO.md`.
