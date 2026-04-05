#!/bin/bash
set -e
pnpm install --frozen-lockfile
pnpm --filter db push
cd lib/db && npx tsc -p tsconfig.json
