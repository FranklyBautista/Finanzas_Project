# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js App Router application using strict TypeScript. Application routes and pages live in `src/app`; API Route Handlers are under `src/app/api`. Reusable UI belongs in `src/components`, with shadcn/ui primitives in `src/components/ui`. Domain code must remain framework-independent:

- `src/lib/finance`: returns, covariance, portfolio metrics, and financial calculations.
- `src/lib/genetic`: population, selection, crossover, mutation, normalization, and optimization.
- `src/lib/market-data`: Yahoo Finance and CSV provider adapters.
- `src/config`: assets and default parameters.
- `src/features/optimization`: request/response types, Zod schemas, and client integration.
- `tests/e2e`: Playwright flows; `src/**/*.test.ts` contains Vitest tests.
- `data`: versioned market-data snapshots and documentation.

Keep financial formulas and genetic logic out of React components. Market-data providers run only on the Node.js server.

## Build, Test, and Development Commands

Use pnpm:

```bash
pnpm install
pnpm dev              # Start local development
pnpm lint             # Run ESLint
pnpm typecheck        # Check TypeScript without emitting files
pnpm test             # Run Vitest tests
pnpm test:coverage    # Generate coverage reports
pnpm test:e2e         # Run Playwright tests
pnpm build            # Create the production build
```

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` before opening a pull request.

## Coding Style & Naming Conventions

Use two-space indentation, strict TypeScript, and Prettier formatting. Run `pnpm format` or `pnpm format:check`. Use `camelCase` for variables/functions, `PascalCase` for React components and types, and kebab-case for component filenames such as `convergence-chart.tsx`. Use the `@/*` alias for imports from `src`.

## Testing Guidelines

Use Vitest for pure finance/genetic logic and fast-check for invariants such as non-negative weights and sums within `1e-10`. Name unit tests `*.test.ts`; name browser tests `*.spec.ts`. Playwright tests should cover user-visible flows and API integration.

## Commit & Pull Request Guidelines

The repository has no established Git history yet. Follow the planned Conventional Commit style, for example `feat(genetic): add tournament selection` or `test(finance): cover zero volatility`. PRs should describe the change, link its issue, include relevant screenshots for UI work, and report lint, typecheck, tests, and build results. Do not merge with failing CI.

## Security & Configuration

Keep secrets server-side and out of client components. Copy `.env.example` to a local environment file when needed; never commit secrets. Validate API input with Zod, use the CSV fallback for reproducibility, and do not add a database or authentication to the MVP without updating the plan.
