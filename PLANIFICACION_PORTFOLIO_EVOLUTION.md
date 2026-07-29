# Planificación técnica — Evolución de Carteras con Algoritmos Genéticos

## 1. Resumen del proyecto

Construir una aplicación web full-stack con Next.js que seleccione una asignación de capital para un conjunto mínimo de 15 activos del NASDAQ-100.

El sistema deberá:

- Obtener precios históricos ajustados de los últimos 3 años desde un proveedor financiero.
- Disponer de un archivo CSV de respaldo con al menos 60 observaciones por activo.
- Calcular retornos logarítmicos, medias anualizadas y la matriz de covarianza.
- Representar cada cartera como un cromosoma de pesos.
- Ejecutar un algoritmo genético con una población mínima de 100 individuos y 500 generaciones.
- Maximizar el Índice de Sharpe.
- Mantener pesos no negativos cuya suma sea exactamente 1 dentro de una tolerancia numérica.
- Mostrar la convergencia del algoritmo, la composición del portafolio, sus métricas y su posición dentro del espacio riesgo-retorno.
- Publicarse en Vercel mediante integración con GitHub.

> Nota conceptual: la “variable metabólica” mencionada en el enunciado debe implementarse como una restricción matemática de viabilidad. No es una variable financiera adicional; es la normalización obligatoria de los pesos.

---

## 2. Alcance funcional

### 2.1. Alcance mínimo obligatorio

1. Seleccionar o cargar al menos 15 activos.
2. Obtener precios de cierre ajustado.
3. Alinear las fechas comunes entre todos los activos.
4. Calcular retornos logarítmicos diarios.
5. Calcular retornos esperados anualizados.
6. Calcular la matriz anualizada de varianzas y covarianzas.
7. Generar al menos 100 carteras aleatorias.
8. Ejecutar selección por torneo.
9. Ejecutar cruce aritmético.
10. Ejecutar mutación aleatoria.
11. Normalizar todos los descendientes.
12. Ejecutar exactamente 500 generaciones por defecto.
13. Maximizar el Índice de Sharpe.
14. Presentar el mejor portafolio encontrado.
15. Mostrar gráficas de convergencia, pesos y riesgo-retorno.
16. Desplegar la aplicación en Vercel.
17. Documentar el repositorio y preparar el informe de desarrollo.

### 2.2. Alcance recomendado

- Configuración de semilla aleatoria para reproducir resultados.
- Elitismo para no perder la mejor solución encontrada.
- Comparación entre la cartera óptima y una cartera equiponderada.
- Nube de carteras aleatorias para visualizar el espacio riesgo-retorno.
- Registro de la fuente de datos, rango temporal y fecha de descarga.
- Descarga de resultados en JSON o CSV.
- Modo automático de respaldo: API primero y CSV si la API falla.

### 2.3. Fuera de alcance para la primera versión

- Autenticación de usuarios.
- Compra o venta real de activos.
- Conexión con corredores de bolsa.
- Persistencia obligatoria en una base de datos.
- Optimización con ventas en corto.
- Costos de transacción, impuestos o rebalanceo periódico.
- Predicción de precios futuros.

---

## 3. Decisiones técnicas principales

### 3.1. Stack tecnológico

| Área                   | Tecnología                       | Uso                                                    |
| ---------------------- | -------------------------------- | ------------------------------------------------------ |
| Aplicación full-stack  | Next.js con App Router           | Interfaz, páginas, lógica de servidor y endpoints      |
| Lenguaje               | TypeScript en modo estricto      | Tipado del motor financiero, algoritmo y API           |
| Interfaz               | React                            | Componentes interactivos                               |
| Estilos                | Tailwind CSS                     | Diseño responsivo                                      |
| Componentes UI         | shadcn/ui                        | Formularios, tarjetas, tablas, alertas y diálogos      |
| Gráficas               | Recharts                         | Convergencia, distribución y dispersión riesgo-retorno |
| Validación             | Zod                              | Validar parámetros, respuestas y archivos              |
| Datos financieros      | Adaptador `yahoo-finance2`       | Proveedor principal, ejecutado únicamente en servidor  |
| Respaldo               | CSV versionado en el repositorio | Reproducibilidad y contingencia                        |
| Pruebas unitarias      | Vitest                           | Motor financiero y evolutivo                           |
| Pruebas de propiedades | fast-check                       | Verificar restricciones invariantes                    |
| Pruebas E2E            | Playwright                       | Flujo principal del dashboard                          |
| Gestor de paquetes     | pnpm                             | Instalación rápida y lockfile reproducible             |
| Calidad                | ESLint y Prettier                | Estilo y revisión estática                             |
| Control de versiones   | GitHub                           | Repositorio y pull requests                            |
| CI                     | GitHub Actions                   | Lint, typecheck, pruebas y build                       |
| CD                     | Integración GitHub–Vercel        | Preview por rama y producción desde `main`             |

### 3.2. Base de datos

No se recomienda agregar una base de datos en el MVP porque el enunciado no exige usuarios ni persistencia de ejecuciones. Los datos de mercado pueden provenir de la API o del CSV, y los resultados pueden mantenerse en el estado de la aplicación.

Agregar una base de datos solamente si se decide guardar historiales de simulación. Esa ampliación debe hacerse después de completar todos los requisitos obligatorios.

### 3.3. Entorno de ejecución

El motor de optimización debe ejecutarse en el servidor con el runtime de Node.js, no en Edge, porque realiza cálculo numérico y utiliza una librería de mercado compatible con Node.

La ruta de optimización deberá declarar una duración máxima razonable y medirse antes del despliegue. El objetivo es que una ejecución de 100 individuos, 500 generaciones y 15 activos finalice cómodamente dentro del límite configurado.

---

## 4. Arquitectura propuesta

```text
Usuario
  |
  v
Dashboard Next.js
  |
  | POST /api/optimize
  v
Controlador de optimización
  |
  +--> Servicio de datos de mercado
  |      +--> YahooFinanceProvider
  |      +--> CsvMarketDataProvider
  |
  +--> Motor financiero
  |      +--> Retornos logarítmicos
  |      +--> Rendimientos anualizados
  |      +--> Matriz de covarianza
  |      +--> Métricas de cartera
  |
  +--> Motor genético
         +--> Población inicial
         +--> Selección por torneo
         +--> Cruce aritmético
         +--> Mutación
         +--> Normalización
         +--> Elitismo
         +--> Historial por generación
```

### 4.1. Principio de separación

La interfaz no debe contener fórmulas financieras ni lógica genética. El motor financiero y el motor evolutivo deben ser módulos TypeScript puros, sin dependencias de React ni de Next.js. Esto permite probarlos de forma aislada.

### 4.2. Flujo de ejecución

1. El usuario selecciona los activos y parámetros.
2. El frontend envía la configuración a `/api/optimize`.
3. El backend valida la solicitud con Zod.
4. El servicio de mercado intenta obtener datos mediante la API.
5. Si la API falla, se carga el CSV de respaldo.
6. Se limpian y alinean las series por fecha.
7. Se calculan una sola vez los retornos, medias y covarianzas.
8. El algoritmo genético recibe únicamente las estadísticas precomputadas.
9. El algoritmo ejecuta 500 generaciones.
10. La API devuelve el mejor portafolio, el historial de convergencia y los datos de visualización.
11. El dashboard presenta resultados y advertencias.

---

## 5. Estructura recomendada del repositorio

```text
portfolio-evolution/
├── .github/
│   └── workflows/
│       └── ci.yml
├── data/
│   ├── nasdaq-adjusted-prices.csv
│   └── README.md
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── assets/
│   │   │   │   └── route.ts
│   │   │   ├── optimize/
│   │   │   │   └── route.ts
│   │   │   └── health/
│   │   │       └── route.ts
│   │   ├── methodology/
│   │   │   └── page.tsx
│   │   ├── error.tsx
│   │   ├── loading.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── charts/
│   │   │   ├── convergence-chart.tsx
│   │   │   ├── portfolio-allocation-chart.tsx
│   │   │   └── risk-return-scatter.tsx
│   │   ├── dashboard/
│   │   │   ├── configuration-form.tsx
│   │   │   ├── metrics-cards.tsx
│   │   │   ├── portfolio-table.tsx
│   │   │   └── source-status.tsx
│   │   └── ui/
│   ├── config/
│   │   ├── assets.ts
│   │   └── defaults.ts
│   ├── features/
│   │   └── optimization/
│   │       ├── schemas.ts
│   │       ├── types.ts
│   │       └── client.ts
│   ├── lib/
│   │   ├── finance/
│   │   │   ├── returns.ts
│   │   │   ├── covariance.ts
│   │   │   ├── portfolio.ts
│   │   │   └── frontier.ts
│   │   ├── genetic/
│   │   │   ├── initialize.ts
│   │   │   ├── selection.ts
│   │   │   ├── crossover.ts
│   │   │   ├── mutation.ts
│   │   │   ├── normalize.ts
│   │   │   ├── random.ts
│   │   │   └── optimize.ts
│   │   ├── market-data/
│   │   │   ├── provider.ts
│   │   │   ├── yahoo-provider.ts
│   │   │   ├── csv-provider.ts
│   │   │   ├── clean.ts
│   │   │   └── service.ts
│   │   └── errors/
│   │       └── app-error.ts
│   └── tests/
│       ├── finance/
│       ├── genetic/
│       └── integration/
├── .env.example
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── README.md
└── tsconfig.json
```

---

## 6. Modelo de datos y contratos

### 6.1. Tipos principales

```ts
type PriceObservation = {
  date: string;
  adjustedClose: number;
};

type AssetSeries = {
  symbol: string;
  observations: PriceObservation[];
};

type MarketDataset = {
  symbols: string[];
  dates: string[];
  adjustedPrices: number[][];
  source: "yahoo" | "csv";
  fetchedAt: string;
};

type PortfolioIndividual = {
  weights: number[];
  fitness: number;
  annualReturn: number;
  annualVolatility: number;
  sharpeRatio: number;
};

type GenerationStats = {
  generation: number;
  bestFitness: number;
  averageFitness: number;
  worstFitness: number;
  diversity: number;
};

type GeneticConfig = {
  populationSize: number;
  generations: number;
  tournamentSize: number;
  crossoverRate: number;
  mutationRate: number;
  mutationSigma: number;
  eliteCount: number;
  seed: number;
};

type OptimizationRequest = {
  symbols: string[];
  startDate: string;
  endDate: string;
  annualRiskFreeRate: number;
  genetic: GeneticConfig;
};

type OptimizationResult = {
  bestPortfolio: PortfolioIndividual;
  generationHistory: GenerationStats[];
  baselinePortfolio: PortfolioIndividual;
  randomPortfolioCloud: Array<{
    annualReturn: number;
    annualVolatility: number;
    sharpeRatio: number;
  }>;
  metadata: {
    source: "yahoo" | "csv";
    symbols: string[];
    observations: number;
    startDate: string;
    endDate: string;
    executionTimeMs: number;
    seed: number;
  };
  warnings: string[];
};
```

### 6.2. Configuración inicial recomendada

```ts
const DEFAULT_CONFIG = {
  populationSize: 100,
  generations: 500,
  tournamentSize: 3,
  crossoverRate: 0.9,
  mutationRate: 0.1,
  mutationSigma: 0.05,
  eliteCount: 2,
  seed: 2026,
  annualRiskFreeRate: 0,
};
```

El valor de la tasa libre de riesgo debe ser configurable. Como el enunciado no establece una tasa, el valor predeterminado más transparente es `0`, dejando constancia de esa decisión en el dashboard y el informe.

---

## 7. Especificación matemática

### 7.1. Retornos logarítmicos

Para cada activo:

```text
r(t) = ln(P(t) / P(t - 1))
```

Donde `P(t)` es el precio de cierre ajustado del día `t`.

### 7.2. Rendimiento esperado anualizado

```text
μ_anual = μ_diaria × 252
```

Para una cartera de pesos `w`:

```text
R_p = wᵀ μ_anual
```

### 7.3. Covarianza anualizada

```text
Σ_anual = Σ_diaria × 252
```

### 7.4. Volatilidad de cartera

```text
σ_p = sqrt(wᵀ Σ_anual w)
```

### 7.5. Índice de Sharpe

```text
Sharpe = (R_p - R_f) / σ_p
```

Donde `R_f` es la tasa libre de riesgo anual.

### 7.6. Casos numéricos especiales

- Si la volatilidad es cero o casi cero, la aptitud debe ser `-Infinity` o un valor penalizado.
- No deben aceptarse precios nulos, negativos o no finitos.
- Debe existir un mínimo de observaciones comunes.
- Las fechas deben ordenarse de forma ascendente.
- Los cálculos internos deben usar pesos entre `0` y `1`, no porcentajes entre `0` y `100`.

---

## 8. Diseño del algoritmo genético

### 8.1. Cromosoma

```text
w = [w1, w2, ..., wn]
```

Restricciones:

```text
wi >= 0
sum(wi) = 1
```

No se permiten posiciones cortas en el alcance mínimo.

### 8.2. Población inicial

Generar al menos 100 vectores aleatorios factibles.

Método recomendado:

1. Generar `n` números aleatorios positivos.
2. Dividir cada número entre la suma total.
3. Evaluar la cartera.
4. Repetir hasta completar la población.

Una alternativa más uniforme es generar variables exponenciales `-ln(U)` y normalizarlas, lo que produce muestras equivalentes a una distribución de Dirichlet uniforme sobre el simplex.

### 8.3. Selección por torneo

1. Seleccionar aleatoriamente `k` individuos.
2. Comparar sus valores de fitness.
3. Retornar el de mayor fitness.
4. Repetir para seleccionar el segundo padre.

Valor inicial recomendado: `k = 3`.

### 8.4. Cruce aritmético

```text
hijo1 = α × padre1 + (1 - α) × padre2
hijo2 = (1 - α) × padre1 + α × padre2
```

Donde `α` es un número aleatorio entre `0` y `1`.

Aunque el cruce aritmético conserva teóricamente la suma, ambos hijos deben normalizarse para corregir errores de punto flotante.

### 8.5. Mutación

Para cada gen, con probabilidad `mutationRate`:

```text
wi' = wi + perturbación
```

La perturbación puede provenir de una distribución normal con desviación `mutationSigma`.

Después de mutar:

1. Reemplazar valores no finitos por cero.
2. Limitar pesos negativos a cero.
3. Normalizar.
4. Corregir el residuo de punto flotante.

### 8.6. Normalización obligatoria

```ts
function normalizeWeights(weights: number[]): number[] {
  const cleaned = weights.map((value) =>
    Number.isFinite(value) ? Math.max(0, value) : 0,
  );

  const sum = cleaned.reduce((acc, value) => acc + value, 0);

  if (sum <= Number.EPSILON) {
    return cleaned.map(() => 1 / cleaned.length);
  }

  const normalized = cleaned.map((value) => value / sum);
  const normalizedSum = normalized.reduce((acc, value) => acc + value, 0);
  const residual = 1 - normalizedSum;

  let largestIndex = 0;
  for (let i = 1; i < normalized.length; i += 1) {
    if (normalized[i] > normalized[largestIndex]) largestIndex = i;
  }

  normalized[largestIndex] += residual;
  return normalized;
}
```

Criterios:

```text
abs(sum(weights) - 1) <= 1e-10
all(weights >= 0)
all(weights <= 1)
```

### 8.7. Elitismo

Copiar directamente los mejores `eliteCount` individuos a la siguiente generación.

Esto garantiza que el mejor fitness conocido no disminuya de una generación a otra.

### 8.8. Criterio de parada

El criterio obligatorio será alcanzar 500 generaciones.

Puede registrarse convergencia anticipada como dato informativo, pero no debe detenerse antes de la generación 500 si se desea cumplir literalmente con el enunciado.

### 8.9. Pseudocódigo general

```text
precalcular μ_anual y Σ_anual
crear generador pseudoaleatorio con semilla
población = generarPoblaciónInicial(100)

para generación desde 0 hasta 499:
    evaluar población
    ordenar por fitness descendente
    registrar mejor, promedio, peor y diversidad
    nuevaPoblación = copiar élites

    mientras nuevaPoblación no esté completa:
        padre1 = torneo(población)
        padre2 = torneo(población)

        si random < crossoverRate:
            hijos = cruceAritmético(padre1, padre2)
        si no:
            hijos = copias de los padres

        para cada hijo:
            mutar
            normalizar
            evaluar
            agregar a nuevaPoblación

    población = nuevaPoblación

retornar mejor individuo global e historial
```

---

## 9. Aproximación de la frontera eficiente

El portafolio de máximo Sharpe representa el portafolio tangente, pero por sí solo no constituye toda la frontera eficiente.

### Implementación mínima recomendada

1. Generar entre 2.000 y 5.000 carteras aleatorias factibles.
2. Calcular rendimiento, volatilidad y Sharpe.
3. Dibujar una gráfica de dispersión:
   - Eje X: volatilidad anual.
   - Eje Y: rendimiento anual.
4. Resaltar:
   - Mejor cartera genética.
   - Cartera equiponderada.
5. Calcular una envolvente superior aproximada para fines visuales.

### Implementación avanzada opcional

Ejecutar optimizaciones adicionales para varios rendimientos objetivo y minimizar la volatilidad mediante una función con penalización. Esto produce una aproximación más fiel a la frontera de Markowitz, pero no debe retrasar los requisitos principales.

---

## 10. API interna

### 10.1. `GET /api/assets`

Responsabilidad:

- Retornar el catálogo configurable de activos.
- No afirmar automáticamente que la lista está actualizada; guardar fecha de verificación.

Respuesta:

```json
{
  "assets": [
    {
      "symbol": "AAPL",
      "name": "Apple Inc."
    }
  ],
  "minimumSelection": 15
}
```

### 10.2. `POST /api/optimize`

Responsabilidad:

- Validar parámetros.
- Obtener o cargar datos.
- Calcular estadísticas financieras.
- Ejecutar el algoritmo.
- Retornar resultados completos.

Validaciones mínimas:

- Mínimo 15 símbolos únicos.
- Fechas válidas.
- Rango cercano a 3 años.
- `populationSize >= 100`.
- `generations >= 500`.
- `tournamentSize >= 2`.
- Tasas y probabilidades dentro de rangos válidos.
- Máximo razonable de activos y población para evitar abuso.
- Cuerpo con tamaño limitado.

### 10.3. `GET /api/health`

Respuesta simple:

```json
{
  "status": "ok",
  "service": "portfolio-evolution"
}
```

---

## 11. Fuente de datos y CSV de respaldo

### 11.1. Estrategia de proveedor

Crear una interfaz:

```ts
interface MarketDataProvider {
  getAdjustedDailyPrices(input: {
    symbols: string[];
    startDate: string;
    endDate: string;
  }): Promise<MarketDataset>;
}
```

Implementaciones:

- `YahooFinanceProvider`.
- `CsvMarketDataProvider`.

El resto de la aplicación no debe conocer la librería concreta utilizada.

### 11.2. Reglas de limpieza

1. Convertir todas las fechas al formato `YYYY-MM-DD`.
2. Ordenar ascendentemente.
3. Eliminar observaciones duplicadas.
4. Usar exclusivamente cierre ajustado.
5. Alinear activos por intersección de fechas.
6. Rechazar activos con datos insuficientes.
7. Rechazar precios no positivos.
8. Reportar cuántas filas se descartaron.
9. Exigir un mínimo de 60 observaciones comunes.
10. Conservar la fuente y la fecha de descarga.

### 11.3. Formato recomendado del CSV

```csv
date,AAPL,MSFT,NVDA,...
2026-01-02,243.85,418.58,138.31,...
2026-01-05,245.11,421.06,140.02,...
```

Ventajas:

- Fácil de revisar.
- Fácil de importar.
- Garantiza fechas alineadas.
- Facilita la defensa y reproducción de resultados.

### 11.4. Estrategia de contingencia

```text
Intentar API
   |
   +-- éxito --> usar datos de API
   |
   +-- error --> cargar CSV
                  |
                  +-- válido --> continuar con advertencia
                  +-- inválido --> mostrar error controlado
```

El dashboard debe mostrar claramente si la ejecución utilizó datos en vivo o el archivo de respaldo.

---

## 12. Diseño del dashboard

### 12.1. Sección de configuración

- Selector múltiple de activos.
- Validación de mínimo 15 activos.
- Fecha inicial y final.
- Tasa libre de riesgo anual.
- Población.
- Generaciones.
- Tamaño del torneo.
- Tasa de cruce.
- Tasa y magnitud de mutación.
- Semilla.
- Botón “Ejecutar optimización”.
- Botón “Restablecer valores”.

Los valores mínimos obligatorios deben estar protegidos. La interfaz puede permitir números mayores, pero no inferiores a los exigidos.

### 12.2. Estado de ejecución

- Indicador de carga.
- Mensaje de la etapa actual.
- Tiempo total.
- Fuente de datos.
- Advertencias recuperables.
- Error claro si la API y el CSV fallan.

### 12.3. Resultados

Tarjetas:

- Mejor Índice de Sharpe.
- Rendimiento anual esperado.
- Volatilidad anual.
- Número de generaciones.
- Suma de pesos.
- Tiempo de ejecución.

Gráficas:

1. Convergencia:
   - Mejor fitness.
   - Fitness promedio.
   - Peor fitness opcional.
2. Distribución de activos:
   - Barras horizontales recomendadas.
   - Evitar depender únicamente de un gráfico circular con 15 categorías.
3. Riesgo-retorno:
   - Nube de carteras.
   - Portafolio tangente.
   - Cartera equiponderada.
4. Opcional:
   - Heatmap de correlaciones.

Tabla:

- Símbolo.
- Peso decimal.
- Peso porcentual.
- Rendimiento individual.
- Volatilidad individual.

### 12.4. Página de metodología

Debe explicar:

- Fuente y limpieza de datos.
- Retornos logarítmicos.
- Covarianza.
- Sharpe.
- Representación del cromosoma.
- Selección, cruce y mutación.
- Normalización.
- Limitaciones del modelo.

---

# 13. Planificación por fases

## Fase 0 — Análisis y definición

### Objetivo

Convertir el enunciado académico en criterios verificables antes de programar.

### Tareas

- [ ] Crear `REQUIREMENTS.md`.
- [ ] Identificar todos los requisitos obligatorios.
- [ ] Separar requisitos mínimos y mejoras.
- [ ] Definir la interpretación de la tasa libre de riesgo.
- [ ] Definir que no se permiten pesos negativos.
- [ ] Definir tolerancia de normalización `1e-10`.
- [ ] Definir cesta inicial de al menos 15 activos.
- [ ] Verificar la pertenencia de los activos al universo solicitado.
- [ ] Fijar la estrategia API + CSV.
- [ ] Definir los parámetros predeterminados del algoritmo.
- [ ] Definir el contrato de entrada y salida de la optimización.
- [ ] Crear issues de GitHub para cada fase.

### Criterio de aceptación

El equipo puede responder sin ambigüedad qué datos entran, qué cálculos se realizan, qué devuelve el sistema y cómo se verifica cada requisito.

---

## Fase 1 — Inicialización del proyecto y calidad

### Objetivo

Crear una base Next.js profesional, tipada y desplegable.

### Tareas

- [ ] Crear el proyecto con Next.js, App Router, TypeScript, Tailwind y carpeta `src`.
- [ ] Activar modo estricto de TypeScript.
- [ ] Configurar pnpm.
- [ ] Configurar ESLint.
- [ ] Configurar Prettier.
- [ ] Instalar Zod, Recharts, Vitest, fast-check y Playwright.
- [ ] Inicializar componentes de shadcn/ui.
- [ ] Crear la estructura de carpetas.
- [ ] Crear `.env.example`.
- [ ] Crear scripts:
  - [ ] `dev`
  - [ ] `build`
  - [ ] `lint`
  - [ ] `typecheck`
  - [ ] `test`
  - [ ] `test:coverage`
  - [ ] `test:e2e`
- [ ] Crear endpoint `/api/health`.
- [ ] Crear una interfaz inicial mínima.
- [ ] Verificar `pnpm build`.

### Criterio de aceptación

El proyecto se ejecuta localmente, compila sin errores y el endpoint de salud responde correctamente.

---

## Fase 2 — Adquisición y validación de datos

### Objetivo

Obtener series limpias, alineadas y reproducibles.

### Tareas

- [ ] Crear `MarketDataProvider`.
- [ ] Implementar `YahooFinanceProvider`.
- [ ] Asegurar que el proveedor solo se importe en servidor.
- [ ] Obtener cierre ajustado diario para al menos 15 símbolos.
- [ ] Obtener aproximadamente 3 años de historial.
- [ ] Crear función para ordenar y deduplicar fechas.
- [ ] Crear función para alinear las series por intersección.
- [ ] Validar precios positivos y finitos.
- [ ] Detectar activos con información insuficiente.
- [ ] Crear CSV de respaldo con al menos 60 fechas comunes.
- [ ] Implementar `CsvMarketDataProvider`.
- [ ] Implementar fallback automático.
- [ ] Crear pruebas para CSV válido e inválido.
- [ ] Registrar fuente, rango y número de observaciones.
- [ ] Mostrar errores entendibles.

### Criterio de aceptación

El sistema produce una matriz rectangular de precios ajustados con las mismas fechas para todos los activos, tanto desde la API como desde el CSV.

---

## Fase 3 — Motor financiero

### Objetivo

Implementar y probar las fórmulas del modelo de Markowitz.

### Tareas

- [ ] Implementar retornos logarítmicos.
- [ ] Implementar media por activo.
- [ ] Implementar anualización con 252 sesiones.
- [ ] Implementar varianza muestral.
- [ ] Implementar covarianza muestral.
- [ ] Construir la matriz simétrica de covarianzas.
- [ ] Implementar rendimiento de cartera.
- [ ] Implementar volatilidad de cartera.
- [ ] Implementar Sharpe.
- [ ] Implementar cartera equiponderada.
- [ ] Precalcular estadísticas antes de ejecutar el algoritmo.
- [ ] Manejar volatilidad cercana a cero.
- [ ] Crear conjuntos pequeños de datos con resultados conocidos.
- [ ] Comparar resultados con un cálculo independiente manual o en hoja de cálculo.
- [ ] Escribir pruebas unitarias.

### Criterio de aceptación

Las funciones producen resultados numéricos correctos y las pruebas cubren casos normales y extremos.

---

## Fase 4 — Motor genético

### Objetivo

Implementar un algoritmo reproducible que conserve la viabilidad de todas las carteras.

### Tareas

- [ ] Implementar generador pseudoaleatorio con semilla.
- [ ] Implementar población inicial.
- [ ] Implementar `normalizeWeights`.
- [ ] Implementar evaluación de fitness.
- [ ] Implementar torneo.
- [ ] Implementar cruce aritmético.
- [ ] Implementar mutación.
- [ ] Implementar elitismo.
- [ ] Implementar creación de nueva generación.
- [ ] Implementar ciclo de 500 generaciones.
- [ ] Registrar mejor, promedio y peor fitness.
- [ ] Registrar una medida de diversidad.
- [ ] Conservar el mejor individuo global.
- [ ] Verificar que los padres no se modifiquen por referencia.
- [ ] Evitar `NaN`, `Infinity` y pesos negativos.
- [ ] Optimizar operaciones de matriz.
- [ ] Medir tiempo de ejecución.
- [ ] Crear pruebas de reproducibilidad.
- [ ] Crear pruebas basadas en propiedades.

### Propiedades obligatorias

- [ ] Toda cartera tiene el mismo número de genes que activos.
- [ ] Todos los pesos son finitos.
- [ ] Todos los pesos son mayores o iguales a cero.
- [ ] La suma de pesos cumple la tolerancia.
- [ ] La población mantiene el tamaño configurado.
- [ ] Con elitismo, el mejor fitness no disminuye.
- [ ] La misma semilla y datos producen el mismo resultado.
- [ ] La ejecución registra 500 generaciones.

### Criterio de aceptación

El algoritmo completa las 500 generaciones, devuelve una cartera factible y no viola restricciones después de inicialización, cruce o mutación.

---

## Fase 5 — Integración backend

### Objetivo

Exponer el motor mediante una ruta segura y validada.

### Tareas

- [ ] Crear esquema Zod de `OptimizationRequest`.
- [ ] Crear esquema de respuesta.
- [ ] Implementar `POST /api/optimize`.
- [ ] Configurar runtime Node.js.
- [ ] Configurar duración máxima.
- [ ] Validar mínimo 15 símbolos.
- [ ] Validar población mínima 100.
- [ ] Validar generaciones mínimas 500.
- [ ] Limitar máximos para proteger el servidor.
- [ ] Integrar el servicio de datos.
- [ ] Integrar el motor financiero.
- [ ] Integrar el motor genético.
- [ ] Generar cartera equiponderada.
- [ ] Generar nube aleatoria riesgo-retorno.
- [ ] Medir tiempo de ejecución.
- [ ] Estandarizar errores.
- [ ] No exponer secretos en respuestas o logs.
- [ ] Crear pruebas de integración.

### Criterio de aceptación

Una solicitud válida devuelve todos los resultados y una solicitud inválida devuelve un error estructurado sin provocar un fallo del servidor.

---

## Fase 6 — Dashboard interactivo

### Objetivo

Permitir configurar, ejecutar y explicar la optimización.

### Tareas

- [ ] Crear formulario tipado.
- [ ] Agregar selector de activos.
- [ ] Impedir menos de 15 activos.
- [ ] Agregar parámetros del algoritmo.
- [ ] Agregar tasa libre de riesgo.
- [ ] Crear estado de carga y errores.
- [ ] Crear tarjetas de métricas.
- [ ] Crear gráfica de convergencia.
- [ ] Crear gráfica de pesos.
- [ ] Crear dispersión riesgo-retorno.
- [ ] Resaltar portafolio tangente.
- [ ] Comparar con cartera equiponderada.
- [ ] Crear tabla detallada.
- [ ] Mostrar suma de pesos.
- [ ] Mostrar fuente de datos.
- [ ] Mostrar rango y número de observaciones.
- [ ] Crear página de metodología.
- [ ] Hacer la interfaz responsiva.
- [ ] Agregar textos de ayuda para términos financieros.
- [ ] Agregar botón para exportar resultados.
- [ ] Evitar mostrar porcentajes con redondeos cuya suma visual sea engañosa.

### Criterio de aceptación

Un usuario puede ejecutar una simulación sin usar la consola, comprender los resultados y verificar visualmente que los pesos suman 100%.

---

## Fase 7 — Pruebas y validación académica

### Objetivo

Demostrar que el sistema es correcto, estable y defendible.

### Tareas

- [ ] Alcanzar cobertura alta en `lib/finance`.
- [ ] Alcanzar cobertura alta en `lib/genetic`.
- [ ] Probar resultados con una semilla fija.
- [ ] Probar varias semillas.
- [ ] Probar distintos conjuntos de 15 activos.
- [ ] Probar API caída y fallback CSV.
- [ ] Probar CSV incompleto.
- [ ] Probar fechas desalineadas.
- [ ] Probar precios nulos o negativos.
- [ ] Probar pesos degenerados.
- [ ] Probar volatilidad cero.
- [ ] Comparar Sharpe del GA con el de la cartera equiponderada.
- [ ] Medir duración en local.
- [ ] Medir duración en preview de Vercel.
- [ ] Crear prueba E2E del flujo principal.
- [ ] Verificar accesibilidad básica.
- [ ] Verificar visualización en móvil y escritorio.
- [ ] Registrar evidencias para el informe.

### Criterio de aceptación

El sistema supera todas las pruebas, maneja fallos esperables y existe evidencia reproducible de los resultados.

---

## Fase 8 — CI/CD y despliegue

### Objetivo

Automatizar la calidad y el despliegue.

### Tareas

- [ ] Crear repositorio de GitHub.
- [ ] Proteger la rama `main`.
- [ ] Trabajar con ramas `feature/*`.
- [ ] Crear pull requests.
- [ ] Configurar GitHub Actions.
- [ ] Ejecutar en CI:
  - [ ] instalación con lockfile
  - [ ] lint
  - [ ] typecheck
  - [ ] pruebas unitarias
  - [ ] build
- [ ] Conectar el repositorio a Vercel.
- [ ] Configurar variables de entorno.
- [ ] Verificar preview deployments.
- [ ] Configurar `main` como producción.
- [ ] Ejecutar prueba completa en preview.
- [ ] Fusionar únicamente con CI aprobada.
- [ ] Verificar producción.
- [ ] Probar fallback CSV en producción.
- [ ] Registrar URL y commit final.

### Criterio de aceptación

Cada pull request genera controles automáticos y un preview; cada merge aceptado a `main` publica una versión funcional.

---

## Fase 9 — Documentación, informe y defensa

### Objetivo

Entregar un proyecto comprensible y preparar la exposición.

### Tareas del README

- [ ] Problema.
- [ ] Objetivo.
- [ ] Capturas.
- [ ] Stack.
- [ ] Arquitectura.
- [ ] Requisitos.
- [ ] Instalación.
- [ ] Variables de entorno.
- [ ] Uso de API y CSV.
- [ ] Parámetros del algoritmo.
- [ ] Scripts.
- [ ] Pruebas.
- [ ] Despliegue.
- [ ] Limitaciones.
- [ ] Integrantes.

### Secciones recomendadas del informe

1. Introducción.
2. Problema de optimización.
3. Fundamentos de Markowitz.
4. Índice de Sharpe.
5. Algoritmos genéticos.
6. Arquitectura del sistema.
7. Fuente y preparación de datos.
8. Implementación del motor financiero.
9. Implementación del motor evolutivo.
10. Restricciones y normalización.
11. Pruebas.
12. Resultados.
13. Convergencia.
14. Comparación con cartera equiponderada.
15. Limitaciones.
16. Conclusiones.
17. Referencias.
18. Anexos.

### Evidencias necesarias

- [ ] Captura de GitHub.
- [ ] Captura de CI.
- [ ] Captura de Vercel.
- [ ] Gráfica de convergencia.
- [ ] Gráfica de riesgo-retorno.
- [ ] Distribución final.
- [ ] Tabla de métricas.
- [ ] Prueba de suma de pesos.
- [ ] Tiempo de ejecución.
- [ ] Semilla y configuración utilizadas.
- [ ] Fuente y período de datos.

### Criterio de aceptación

Otro desarrollador puede ejecutar el proyecto siguiendo el README y el equipo puede explicar cada fórmula, operador genético y decisión técnica.

---

## 14. Distribución para tres integrantes

### Integrante A — Datos y modelo financiero

- Proveedor financiero.
- CSV.
- Limpieza y alineación.
- Retornos.
- Covarianza.
- Métricas.
- Pruebas financieras.
- Sección financiera del informe.

### Integrante B — Motor genético y API

- Generador con semilla.
- Población.
- Selección.
- Cruce.
- Mutación.
- Normalización.
- Elitismo.
- Endpoint de optimización.
- Pruebas evolutivas.
- Sección algorítmica del informe.

### Integrante C — Dashboard y DevOps

- Formulario.
- Tarjetas.
- Gráficas.
- Tabla.
- Página de metodología.
- CI.
- Vercel.
- Pruebas E2E.
- Capturas y documentación de despliegue.

### Trabajo compartido

- Definir contratos.
- Revisar pull requests.
- Integrar módulos.
- Validar resultados.
- Redactar conclusiones.
- Preparar la defensa.

---

## 15. Estrategia de Git

### Ramas

```text
main
feature/project-setup
feature/market-data
feature/finance-engine
feature/genetic-engine
feature/optimization-api
feature/dashboard
feature/testing
docs/report
```

### Reglas

- No desarrollar directamente en `main`.
- Cada tarea debe estar asociada a un issue.
- Cada fase debe integrarse mediante pull request.
- Un integrante distinto debe revisar cada PR.
- No fusionar con errores de lint, tipos, pruebas o build.
- Usar commits pequeños y descriptivos.

Ejemplos:

```text
feat(finance): calculate annualized covariance matrix
feat(genetic): add tournament selection
fix(genetic): normalize weights after mutation
test(finance): cover zero-volatility portfolio
docs(readme): document csv fallback
```

---

## 16. Criterios globales de aceptación

El proyecto estará terminado cuando:

- [ ] Usa Next.js como frontend y backend.
- [ ] Está publicado en Vercel.
- [ ] Está conectado a GitHub.
- [ ] Usa al menos 15 activos.
- [ ] Trabaja con aproximadamente 3 años de datos o con el CSV mínimo exigido.
- [ ] Usa cierre ajustado.
- [ ] Calcula retornos logarítmicos.
- [ ] Calcula matriz de covarianza.
- [ ] Calcula rendimiento y volatilidad anualizados.
- [ ] Maximiza Sharpe.
- [ ] Tiene población de al menos 100.
- [ ] Usa selección por torneo.
- [ ] Usa cruce aritmético.
- [ ] Usa mutación.
- [ ] Ejecuta 500 generaciones.
- [ ] Normaliza después de las operaciones.
- [ ] Mantiene pesos no negativos.
- [ ] La suma de pesos cumple la tolerancia.
- [ ] Muestra convergencia.
- [ ] Muestra distribución.
- [ ] Muestra métricas finales.
- [ ] Muestra riesgo-retorno.
- [ ] Tiene pruebas automatizadas.
- [ ] Tiene README.
- [ ] Tiene informe.
- [ ] Puede defenderse con datos reproducibles.

---

## 17. Riesgos y mitigaciones

| Riesgo                                | Consecuencia                   | Mitigación                                                 |
| ------------------------------------- | ------------------------------ | ---------------------------------------------------------- |
| Proveedor Yahoo no oficial            | Fallos o cambios inesperados   | Adaptador desacoplado y CSV de respaldo                    |
| Límites o bloqueos de API             | No obtener los 15 activos      | Caché, llamadas controladas y snapshot local               |
| Fechas desalineadas                   | Matriz incorrecta              | Intersección de fechas y validación                        |
| Datos no ajustados                    | Retornos distorsionados        | Validar campo de cierre ajustado                           |
| Tiempo de ejecución en Vercel         | Timeout                        | Precalcular matrices, optimizar loops y limitar parámetros |
| Pesos negativos                       | Cartera inválida               | Clamp y normalización                                      |
| Suma distinta de 1                    | Incumplimiento                 | Normalización y corrección residual                        |
| Sharpe infinito                       | Resultados inválidos           | Penalizar volatilidad cercana a cero                       |
| Resultados no reproducibles           | Defensa difícil                | Semilla fija y snapshot de datos                           |
| Confundir punto tangente con frontera | Error conceptual               | Nube riesgo-retorno y explicación metodológica             |
| Redondeo visual                       | Suma aparente distinta de 100% | Mostrar suma interna y ajustar solo presentación           |
| Exceso de alcance                     | Entrega incompleta             | Terminar MVP antes de mejoras                              |

---

## 18. Orden estricto de implementación

Codex debe respetar este orden:

1. Tipos y contratos.
2. Pruebas de normalización.
3. Función de normalización.
4. Motor financiero con pruebas.
5. Motor genético con pruebas.
6. Proveedor CSV.
7. Proveedor API.
8. Servicio de fallback.
9. Endpoint de optimización.
10. Dashboard.
11. Gráficas.
12. Pruebas E2E.
13. CI.
14. Vercel.
15. Documentación.

No construir primero el dashboard. El riesgo principal del proyecto está en la corrección matemática y evolutiva.

---

# 19. Prompt maestro para Codex

Actúa como arquitecto y desarrollador senior especializado en Next.js, TypeScript, optimización numérica, algoritmos genéticos y software financiero académico.

Debes construir una aplicación full-stack llamada **Portfolio Evolution**, cuyo objetivo es encontrar una asignación de capital de máximo Índice de Sharpe para un conjunto mínimo de 15 activos del NASDAQ-100.

## Requisitos obligatorios

- Usa Next.js con App Router.
- Usa TypeScript estricto.
- Usa Route Handlers para la API.
- Usa el runtime Node.js para el cálculo.
- Obtén aproximadamente 3 años de cierres ajustados.
- Implementa un proveedor principal desacoplado mediante `yahoo-finance2`.
- Implementa un proveedor CSV de respaldo con al menos 60 fechas y 15 activos.
- Alinea todos los activos por fechas comunes.
- Calcula retornos logarítmicos diarios.
- Anualiza medias y covarianzas usando 252 sesiones.
- Calcula rendimiento, volatilidad e Índice de Sharpe.
- Representa la cartera con un vector de pesos no negativos.
- Genera una población mínima de 100 carteras.
- Implementa selección por torneo.
- Implementa cruce aritmético.
- Implementa mutación aleatoria.
- Implementa elitismo.
- Ejecuta 500 generaciones.
- Normaliza después de inicialización, cruce y mutación.
- Garantiza `abs(sum(weights) - 1) <= 1e-10`.
- Usa semilla aleatoria configurable.
- Registra mejor, promedio y peor fitness por generación.
- Compara contra una cartera equiponderada.
- Genera una nube de carteras para la gráfica riesgo-retorno.
- Muestra convergencia, distribución, métricas y dispersión.
- Despliega mediante GitHub y Vercel.
- Incluye pruebas unitarias, de propiedades, integración y E2E.

## Reglas de arquitectura

- No coloques fórmulas en componentes React.
- Mantén `lib/finance` y `lib/genetic` como módulos TypeScript puros.
- No acoples el motor a Yahoo Finance.
- Valida toda entrada con Zod.
- No agregues base de datos en el MVP.
- No uses Edge runtime.
- No expongas claves al cliente.
- No recomputes retornos ni covarianzas para cada individuo.
- No permitas `NaN`, `Infinity` ni pesos negativos.
- No detengas la ejecución antes de 500 generaciones.
- No modifiques objetos padre por referencia.
- No avances a la interfaz hasta que las pruebas del motor pasen.

## Forma de trabajo

1. Lee esta planificación completa.
2. Crea primero un `TASKS.md` con checkboxes.
3. Implementa una fase por vez.
4. Antes de modificar archivos, explica brevemente qué cambiarás.
5. Después de cada fase, ejecuta lint, typecheck y pruebas.
6. Corrige todos los fallos antes de continuar.
7. Mantén cambios pequeños y fáciles de revisar.
8. Actualiza `TASKS.md` al completar tareas.
9. Documenta decisiones importantes en `README.md`.
10. No inventes datos ni marques tareas como completadas sin verificar.

## Primera tarea

Comienza únicamente con:

- Inicialización del proyecto.
- Estructura de carpetas.
- Tipos y contratos.
- Configuración de Vitest.
- Pruebas de `normalizeWeights`.
- Implementación de `normalizeWeights`.

Detente al finalizar esa fase y entrega:

- Archivos creados.
- Decisiones tomadas.
- Comandos ejecutados.
- Resultado de lint, typecheck y pruebas.
- Próxima fase recomendada.
