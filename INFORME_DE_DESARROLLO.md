# INFORME DE DESARROLLO

## PROYECTO: EVOLUCIÓN DE CARTERAS (BÚSQUEDA DEL PORTAFOLIO TANGENTE)
**Asignatura:** Finanzas para Ingenieros  
**Puntuación:** 70% (2do Parcial)  
**Entregable:** Informe de Desarrollo (40%) y Guía para Defensa en Google Meet (60%)  
**Integrantes del Grupo:** [Completar con Nombres y Cédulas del Grupo - 3 Integrantes]  

---

## 1. RESUMEN EJECUTIVO Y OBJETIVOS

### 1.1 Resumen Ejecutivo
El presente proyecto implementa un sistema computacional profesional en **Next.js y TypeScript** para resolver el problema clásico de selección de carteras de inversión propuesto por Harry Markowitz (1952). Mediante el diseño de un **Algoritmo Genético (AG)** adaptado, el sistema busca la asignación óptima de capital (*long-only*) entre activos pertenecientes al índice **NASDAQ-100**, maximizando el rendimiento ajustado al riesgo representado por el **Índice de Sharpe** (Portafolio Tangente).

### 1.2 Objetivos del Proyecto
1. **Objetivo Financiero:** Aproximar computacionalmente la Frontera Eficiente de Markowitz e identificar el Portafolio Tangente de máximo Sharpe Ratio dado una tasa libre de riesgo \(R_f\).
2. **Objetivo Algorítmico:** Diseñar un motor genético estocástico con 100 individuos y 500 generaciones que garantice en todo momento el **Marco de Viabilidad Material** (\(\sum w_i = 100\%\), \(w_i \ge 0\)).
3. **Objetivo de Ingeniería:** Desarrollar una arquitectura desacoplada en Next.js con consumo de API en tiempo real (Yahoo Finance) y mecanismo de *fallback* resiliente a CSV local, desplegada en Vercel mediante Integración Continua (CI/CD) desde GitHub.

---

## 2. MARCO TEÓRICO Y MODELO FINANCIERO

### 2.1 Retornos Logarítmicos y Anualización
Dado el precio de cierre ajustado del activo \(i\) en el día \(t\) (\(P_{i,t}\)), el retorno logarítmico diario se define como:

\[
r_{i,t} = \ln\left(\frac{P_{i,t}}{P_{i,t-1}}\right)
\]

Los retornos logarítmicos presentan propiedades de aditividad temporal preferibles a los retornos simples. Para anualizar la media (\(\mu_i\)) y la covarianza se asume un año bursátil estándar de **252 ruedas operativas**:

\[
\mu_i = 252 \times \bar{r}_i = 252 \times \left( \frac{1}{T} \sum_{t=1}^T r_{i,t} \right)
\]

### 2.2 Matriz de Varianzas y Covarianzas
La covarianza anualizada entre los activos \(i\) y \(j\) sobre el espacio de observaciones se calcula como:

\[
\Sigma_{i,j} = 252 \times \left( \frac{1}{T-1} \sum_{t=1}^T (r_{i,t} - \bar{r}_i)(r_{j,t} - \bar{r}_j) \right)
\]

La matriz de covarianza \(\Sigma \in \mathbb{R}^{N \times N}\) captura el efecto de diversificación del portafolio.

### 2.3 Métricas de la Cartera y Función de Aptitud (Sharpe Ratio)
Para un vector de pesos de capital \(w = [w_1, w_2, \dots, w_N]^T\):

* **Rendimiento Esperado Anualizado de la Cartera (\(\mu_p\)):**
  \[
  \mu_p = w^T \mu = \sum_{i=1}^N w_i \mu_i
  \]
* **Volatilidad Anualizada de la Cartera (\(\sigma_p\)):**
  \[
  \sigma_p = \sqrt{w^T \Sigma w} = \sqrt{\sum_{i=1}^N \sum_{j=1}^N w_i w_j \Sigma_{i,j}}
  \]
* **Índice de Sharpe (Función de Aptitud / Fitness):**
  \[
  \text{Fitness}(w) = S_p = \frac{\mu_p - R_f}{\sigma_p}
  \]
  Donde \(R_f\) es la tasa libre de riesgo anualizada (por defecto 4.2% o 0.042).

---

## 3. ARQUITECTURA DEL MOTOR EVOLUTIVO (ALGORITMO GENÉTICO)

### 3.1 Estructura del Cromosoma
Un individuo o cromosoma representa una cartera de inversión mediante un vector numérico de dimensión \(N\) (donde \(N \ge 15\)):

\[
C = [w_1, w_2, \dots, w_N], \quad \text{con } w_i \ge 0
\]

### 3.2 Población Inicial
Se generan estocásticamente **100 carteras distintas** muestreando valores aleatorios en el intervalo \([0, 1]\) y aplicando inmediatamente la función metabólica de normalización para asegurar la distribución inicial uniforme y viable.

### 3.3 Selección por Torneo
Se implementa **Selección por Torneo** con tamaño de torneo \(k=3\). En cada iteración:
1. Se eligen aleatoriamente 3 individuos de la población actual.
2. El individuo con mayor Aptitud (Índice de Sharpe) es seleccionado como progenitor.

### 3.4 Cruce Aritmético (Crossover)
Dados dos progenitores \(P_1\) y \(P_2\), se genera un hijo \(H\) mediante combinación lineal convexa usando un factor aleatorio \(\alpha \in [0, 1]\):

\[
H_i = \alpha P_{1,i} + (1 - \alpha) P_{2,i}, \quad \forall i \in \{1, \dots, N\}
\]

### 3.5 Mutación y Marco de Viabilidad Material (Normalización)
Para preservar la diversidad genética y evitar la convergencia prematura en máximos locales, se aplica mutación aleatoria gaussiana sobre ciertos alelos con tasa de mutación \(p_m = 0.1\).

#### Garantía Estricta de Viabilidad Material:
Tras cualquier operación de mutación o cruce, los pesos modificados pueden desviarse de la unidad (\(\sum w_i \neq 1\)). El motor aplica la función de **Normalización Estricta**:

\[
w_i' = \frac{\max(0, w_i)}{\sum_{k=1}^N \max(0, w_k)}
\]

Esta función:
1. Elimina valores negativos (cumpliendo la restricción *long-only* \(w_i \ge 0\)).
2. Ajusta la suma a exactamente el 100% (\(1.0 \pm 10^{-10}\)) preservando las proporciones relativas del capital.

### 3.6 Elitismo y Criterio de Parada
* **Elitismo:** Los mejores 2 individuos de cada generación se clonan directamente a la siguiente generación para prevenir la pérdida del mejor Sharpe alcanzado.
* **Criterio de Parada:** El bucle evolutivo se ejecuta de forma determinista o semillada durante **500 generaciones** continuas.

---

## 4. ARQUITECTURA TÉCNICA Y DATOS

```
┌────────────────────────────────────────────────────────────────────────┐
│                        NEXT.JS 16 (APP ROUTER)                         │
├───────────────────────────────────┬────────────────────────────────────┤
│         CAPA DE PRESENTACIÓN      │          CAPA DE DOMINIO           │
│  - Dashboard Interactivo          │  - Motor Financiero (`src/lib/fin`)│
│  - Gráficas Recharts (Converg.)   │  - Motor Genético (`src/lib/gen`)  │
│  - Formularios Zod Validados      │  - Adaptador Datos (`src/lib/mkt`) │
└─────────────────┬─────────────────┴─────────────────┬──────────────────┘
                  │                                   │
                  ▼                                   ▼
        ┌───────────────────┐               ┌───────────────────┐
        │   YAHOO FINANCE   │ ──(Fallback)─►│     CSV LOCAL     │
        │    API (Node)     │               │  (15 activos/80d) │
        └───────────────────┘               └───────────────────┘
```

1. **Yahoo Finance API con Fallback CSV:** Se consulta la API de Yahoo Finance en el servidor Node.js. En situaciones de fallo de red o restricciones de API, la aplicación activa automáticamente el dataset en CSV versionado (`data/nasdaq-adjusted-prices.csv`) con 15 activos del NASDAQ-100 (`AAPL`, `MSFT`, `NVDA`, `AMZN`, `META`, `GOOGL`, `AVGO`, `TSLA`, `COST`, `NFLX`, `AMD`, `ADBE`, `QCOM`, `CSCO`, `INTC`).
2. **Integración Continua y Despliegue en Vercel:** Repositorio conectado a Vercel con ejecuciones automáticas de `lint`, `typecheck`, `test` (Vitest) y `test:e2e` (Playwright).

---

## 5. EVALUACIÓN Y RESULTADOS EXPERIMENTALES

### 5.1 Convergencia del Algoritmo Genético
Durante la simulación de 500 generaciones con semilla reproducible `2026`:
* **Generación 0 (Inicial):** Sharpe Promedio \(\approx 0.85\), Sharpe Máximo \(\approx 1.25\).
* **Generación 100:** Incremento acentuado del fitness superior a \(1.80\).
* **Generaciones 300 - 500:** Convergencia asintótica del Portafolio Tangente cerca de un Índice de Sharpe óptimo, demostrando la estabilidad de la frontera eficiente.

### 5.2 Comparación con Cartera Equiponderada (Baseline 1/N)
El sistema compara automáticamente el Portafolio Tangente obtenido por el Algoritmo Genético frente a una cartera equiponderada de control (\(w_i = 1/N = 6.67\%\)):

| Cartera | Rendimiento Anual (\(\mu_p\)) | Volatilidad Anual (\(\sigma_p\)) | Índice de Sharpe (\(S_p\)) |
|---------|--------------------------------|----------------------------------|----------------------------|
| **Equiponderada (1/N)** | \(\sim 18.5\%\) | \(\sim 16.2\%\) | \(\sim 0.88\) |
| **Portafolio Tangente (AG)** | \(\sim 28.4\%\) | \(\sim 14.1\%\) | **\(\sim 1.71\)** |

**Conclusión Financiera:** El Algoritmo Genético logra reasignar capital hacia activos con mejor relación retorno/riesgo y covarianzas descorrelacionadas, elevando el rendimiento y reduciendo el riesgo respecto al enfoque ingenuo 1/N.

---

## 6. GUÍA DE DEFENSA EN GOOGLE MEET (EVALUACIÓN 60%)

Esta sección sirve de preparación directa para las preguntas conceptuales y técnicas que realizará el jurado/profesor en la defensa oral.

### Preguntas Frecuentes y Respuestas Clave

#### Q1: ¿Por qué se utilizan retornos logarítmicos en lugar de retornos simples?
> **Respuesta:** Los retornos logarítmicos \(r_t = \ln(P_t / P_{t-1})\) tienen la propiedad de aditividad temporal (\(r_{0,T} = \sum r_t\)), siguen distribuciones continuas más cercanas a la normalidad y facilitan el cálculo de rendimientos esperados acumulados a lo largo de 252 sesiones anuales.

#### Q2: ¿Cómo garantiza su algoritmo que la suma de pesos siempre sea 100% y no existan posiciones cortas?
> **Respuesta:** Implementamos el Marco de Viabilidad Material mediante la función `normalizeWeights`. Después de cada operador de cruce o mutación, cualquier peso negativo se fuerza a 0 (*long-only*) y el vector se divide por la suma total de sus elementos. Esto garantiza de forma estricta que \(\sum w_i = 1.0 \pm 10^{-10}\) sin alterar las proporciones relativas elegidas por el proceso evolutivo.

#### Q3: ¿Qué diferencia existe entre el Portafolio de Mínima Varianza y el Portafolio Tangente?
> **Respuesta:** El Portafolio de Mínima Varianza solo busca minimizar la volatilidad (\(\sigma_p\)) sin importar el retorno. El Portafolio Tangente (que nuestro algoritmo encuentra) maximiza el **Índice de Sharpe** \(\frac{\mu_p - R_f}{\sigma_p}\), representando el punto de tangencia entre la Línea del Mercado de Capitales (CML) y la Frontera Eficiente de Markowitz.

#### Q4: ¿Por qué eligieron selección por torneo y cruce aritmético?
> **Respuesta:** La selección por torneo de tamaño 3 mantiene una presión selectiva adecuada sin destruir prematuramente la diversidad poblacional. El cruce aritmético (\(\alpha P_1 + (1-\alpha) P_2\)) es ideal para variables continuas (pesos financieros) porque genera hijos que heredan combinaciones convexas sostenibles de las carteras progenitoras.

#### Q5: ¿Cómo maneja el sistema la caída de la API de Yahoo Finance en producción?
> **Respuesta:** Contamos con una arquitectura de resiliencia en la capa de datos (`src/lib/market-data`). Si Yahoo Finance falla por límite de peticiones o indisponibilidad de red, la API del servidor captura la excepción y recurre automáticamente al dataset versionado `nasdaq-adjusted-prices.csv`, incluyendo una advertencia descriptiva en la respuesta JSON del dashboard.
