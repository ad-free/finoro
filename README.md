# Finoro

Multi-industry financial management platform for Vietnamese small businesses.

Snap an invoice → AI extracts data → confirm → it flows into your books. One platform for income/expenses, payroll, inventory, assets, bookings, and reporting — no separate software per industry.

## Key Features

- **AI invoice extraction** — upload PDFs or photos, AI extracts vendor, line items, totals. Review and confirm in one click
- **Multi-industry** — grocery, restaurant, clinic, salon, gas station, garage, rental. Industries differ by data config, not code branches
- **Modular** — 19 domain modules (transactions, inventory, payroll, assets, bookings, leases, banking...). Enable what you need
- **Vietnamese-first** — locale, language, tax rules, and e-invoice format designed for Vietnam from day one
- **Two-tier permission** — Platform Admin + Business User with roles (owner/accountant/staff/viewer)

## Tech Stack

| Layer | Stack |
|---|---|
| Backend | Python 3.12 / FastAPI / SQLAlchemy 2.0 async / PostgreSQL 16 |
| Frontend | React 19 / TypeScript 5.7 / Vite 6 / Tailwind CSS v4 |
| Background | Arq + Redis |
| Infra | Docker Compose (PostgreSQL + Redis + MinIO) / Nginx |

## Project Structure

```
backend/          → FastAPI app (19 domain modules)
  app/
    core/         → Config, DB, security, base model
    modules/      → 00.identity through 18.admin
frontend/         → React SPA
  src/
    lib/          → API client, utilities
    i18n/         → en + vi locales
docs/
  ARCHITECTURE.md → System design, C4 diagrams, data flows
  decisions/      → Architecture Decision Records (ADRs)
  ERD.md          → Full entity relationship diagram
```

## Quick Start

```bash
# Start infrastructure
docker compose up -d

# Backend
cd backend
uv run uvicorn app.main:app --reload

# Frontend
cd frontend
npm run dev
```

See `Makefile` for all commands (`make lint`, `make test`, `make typecheck`).

## Documentation

| File | What it covers |
|---|---|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System context, module dependency graph, deployment, data flows |
| [ERD.md](docs/ERD.md) | 35+ tables with Mermaid diagrams |
| [decisions/](docs/decisions/) | 7 ADRs covering key architectural choices |
| [AGENTS.md](AGENTS.md) | AI coding assistant instructions (conventions, commands) |
| [Finoro-Project-Plan.md](Finoro-Project-Plan.md) | Full roadmap, risks, UX gotchas, engineering standards |

## License

MIT
