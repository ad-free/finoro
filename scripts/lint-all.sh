#!/bin/bash
set -e
echo "=== Backend ==="
cd backend && ruff check --fix . && ruff format . && mypy --ignore-missing-imports .
echo "=== Frontend ==="
cd ../frontend && npm run lint && npx tsc --noEmit
echo "=== All checks passed ==="
