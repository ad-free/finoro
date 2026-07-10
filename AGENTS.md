# Finoro — AI Instructions

Multi-industry financial management platform for Vietnamese small businesses. AI-powered invoice extraction (OCR + Claude API). Modular monolith with 19 domain modules.

## Tech Stack

- **Backend:** Python 3.12+ / FastAPI / SQLAlchemy 2.0 (async) / PostgreSQL 16 / Alembic / Arq (Redis) / PyMuPDF / WeasyPrint
- **Frontend:** React 19 / TypeScript 5.7 (strict) / Vite 6 / Tailwind CSS v4 / TanStack Query 5 / react-i18next / shadcn/ui
- **Infra:** Docker Compose (PostgreSQL + Redis + MinIO) / Nginx
- **Lint/Type:** ruff (line-length=120) + mypy (strict) / ESLint 9 + Prettier 3.4
- **Testing:** pytest 9 + pytest-asyncio / vitest + @testing-library/react

## Project Structure

```
backend/
  app/
    main.py          # FastAPI app factory, /api/v1/health
    core/            # base.py, config.py, database.py, security.py
    modules/         # 19 modules (00.identity through 18.admin)
      {module}/
        models.py    # SQLAlchemy models (only layer implemented so far)
        schemas.py   # Pydantic schemas (TODO)
        router.py    # FastAPI routes (TODO)
        service.py   # Business logic (TODO)
  tests/
    factories/       # Test data factories
    modules/         # Per-module tests
frontend/
  src/
    lib/api.ts       # Centralized API client (fetch + Bearer token)
    i18n/            # en + vi locales
    components/      # Shared UI (TODO)
    features/        # Feature modules (TODO)
docs/
  ERD.md             # Full Mermaid ERD (35+ tables)
```

## Conventions

### Backend (Python)
- `from __future__ import annotations` in every `.py` file
- **No** `Optional[X]`, `Union[X,Y]`, `List[X]`, `Dict[X,Y]`, `Tuple[X,Y]`, `Type[X]` — use `X | None`, `X | Y`, `list[X]`, `dict[X,Y]`, `tuple[X,Y]`, `type[X]`
- Use `collections.abc` (`Sequence`, `Callable`, `Iterator`) over `typing` versions
- `Self` return type for classmethods; `StrEnum` over `class Str(str, Enum)`; `zoneinfo` over `pytz`
- Pydantic v2: `model_config = SettingsConfigDict(...)`, not v1 `BaseSettings`
- `async def` for all route handlers and DB sessions
- UUID PKs on all models via `BaseModelMixin` (includes `business_id`, soft-delete, timestamps, `created_by`/`updated_by`)
- Money stored as integers (VND × 100)
- Soft delete on main tables; hard delete only on join tables
- Multi-tenancy via `business_id` FK
- AuditLog is append-only (no updates/deletes)
- Response: `{ data, error, meta }`; Error: `{ code, message, details? }`

### Frontend (TypeScript/React)
- Named exports, `const` over `let`, `import type` for type-only imports
- `interface` over `type` for object shapes
- Tailwind v4 with `@theme` (no JS config file)
- `@/` path alias for clean imports
- React Router v7 + TanStack Query v5 for routing/server state

## Commands

| Task | Command |
|---|---|
| Backend dev | `uvicorn app.main:app --reload` (or `make dev-backend`) |
| Frontend dev | `npm run dev` (or `make dev-frontend`) |
| Lint backend | `ruff check --fix . && ruff format .` (or `make lint-backend`) |
| Type check backend | `mypy --ignore-missing-imports .` (or `make typecheck-backend`) |
| Test backend | `PYTHONPATH=. pytest -v` (or `make test-backend`) |
| Lint frontend | `npm run lint` (or `make lint-frontend`) |
| Test frontend | `npm run test` (or `make test-frontend`) |
| Docker up | `docker compose up -d` (or `make docker-up`) |

## Module Architecture

Each module follows a consistent pattern: `models.py` → `schemas.py` → `service.py` → `router.py`. Modules are ordered (00–18) by dependency. Cross-module reads are allowed; writes must go through the owning module's service. Domain events handle cross-cutting concerns.

Industries differ by data configuration (`IndustryTemplate`), not code branches.

## Phase

Sprints 1–9 complete. Schemas/services/routers implemented for 9 core modules (identity, business, transactions, admin, documents, inventory, employees, reporting, audit). Backend lint/typecheck clean (86 files, 0 errors). **63 integration tests passing** covering all 9 modules. Frontend pages built for all 9 modules. See `Finoro-Project-Plan.md` for full roadmap.

### Test Infrastructure Design
- Each HTTP request gets a **fresh session** via `dependency_overrides[get_db]` to avoid asyncpg greenlet-context issues on Python 3.13 + Windows
- `auth_headers`/`admin_headers` use their **own independent session** with `commit()` (no session sharing with client)
- `clean_db` autouse fixture truncates all tables between tests via raw asyncpg connection
- `seed_industry_template()` helper for creating test data in `db_session`
- Engine uses `NullPool` — no connection pooling for tests
- `asyncio_default_test_loop_scope = "session"` in `pyproject.toml`
- Test database: `{production_db}_test`
