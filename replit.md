# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Artifacts

- **Enrollment System** (`artifacts/enrollment`) — React + Vite web app at `/`. School Management System Enrollment module with blue sidebar (`hsl(224,76%,28%)`). All pages use live PostgreSQL data via the API server. Pages: Dashboard, Students, Enrollment Requests, Enrolled Students, Sections/Classes, Academic Year, Reports, Settings.
- **API Server** (`artifacts/api-server`) — Express 5 API server at `/api`
- **Mockup Sandbox** (`artifacts/mockup-sandbox`) — Component preview server at `/__mockup`

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + wouter
- **API framework**: Express 5
- **Database**: PostgreSQL (raw `pool.query()` SQL in `core.ts`; no Drizzle ORM for core tables)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
