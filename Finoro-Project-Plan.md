# FINORO — Project Plan

**A multi-industry financial management platform for household businesses & small enterprises**

---

## 1. Product Vision

Finoro is a single web application that helps small business owners (clinics, gas stations, restaurants, grocery stores, salons, garages, rental properties...) manage all financial operations: income/expenses, taxes, profit/loss, payroll, inventory, assets/equipment, booking — **without separate software for each industry**.

**Core principle:** a single shared core system for every industry. Differences between industries live in **data configuration** (categories, terminology, enabled modules), not in separate code.

**Key differentiator:** users can **snap/upload invoices (PDF/images)**, the system auto-extracts data via AI, the user confirms, and data flows into the books — reducing manual entry.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite (with `@tailwindcss/vite` plugin) |
| Backend | Python 3.12+ + FastAPI + SQLAlchemy[asyncio] + Alembic + asyncpg |
| Database | PostgreSQL 16+ |
| Object Storage | S3-compatible (MinIO if self-hosted) — stores original PDF/images |
| Background jobs | **Arq** + Redis (simpler than Celery, good enough for MVP). Upgrade to Celery later if workload grows |
| Data extraction | pdfplumber/PyMuPDF (PDF), **Pillow + OpenCV** (image preprocessing: deskew, contrast, grayscale), Tesseract (OCR with `tesseract-ocr-vie` language pack), LLM (Claude API) for invoice structure understanding |
| Email | Brevo (Sendinblue) or AWS SES — for notification emails, invoice sending |
| PDF generation | WeasyPrint (Python HTML → PDF) — for reports/exports |
| CI/CD | GitHub Actions — lint → typecheck → test → build → deploy |
| Rate limiting | `fastapi-limiter` or custom asyncio middleware (slowapi has poor async support) — 100 req/min/user general, 10 req/min extraction |
| Backend packages | See §2.1 for complete dependency list |
| Frontend packages | See §2.2 for complete dependency list |
| Frontend state | TanStack Query v5 (server state) + Zustand (client state) |
| Form & validation | React Hook Form + Zod |
| UI Kit | **shadcn/ui** (Radix UI + Tailwind CSS v4) — latest CLI (`npx shadcn@latest init`), "new-york" style |
| CSS Framework | **Tailwind CSS v4** — config via `@theme` in CSS, no `tailwind.config.js` needed. **Fallback**: lock to v3 if shadcn/ui or Tremor aren't v4-compatible yet |
| Icon | lucide-react |
| Data viz | Recharts (custom charts). Tremor — use only if Tailwind v4 compatible; fallback = shadcn/ui cards |
| Animation | CSS transitions for MVP (cheap). Framer Motion deferred to Phase 7 (35KB gzipped) |
| Toast / Notifications | `sonner` (bundled with shadcn/ui) — lightweight toast component |
| Command palette | cmdk (quick transaction lookup, business switching) |
| Data tables | TanStack Table v8 + `@tanstack/react-virtual` for large lists |
| Font | Be Vietnam Pro (good Vietnamese accent support) or Inter |
| Loading states | shadcn/ui `Skeleton` component + React Router `Suspense` |
| Routing | React Router v7 — lazy-loaded routes with code splitting |
| Deployment FE | Nginx + Dockerfile (multi-stage build) |
| Deployment BE | Dockerfile (multi-stage build) |

### 2.1 Backend Python Packages (pyproject.toml)

```toml
[project]
name = "finoro-backend"
requires-python = ">=3.12"
dependencies = [
    # Web framework
    "fastapi>=0.115",
    "uvicorn[standard]>=0.32",

    # Database
    "sqlalchemy[asyncio]>=2.0",
    "asyncpg>=0.30",
    "alembic>=1.14",

    # Auth
    "python-jose[cryptography]>=3.3",
    "passlib[bcrypt]>=1.7",

    # Validation & config
    "pydantic>=2.9",
    "pydantic-settings>=2.6",
    "python-multipart>=0.0.12",   # file upload support

    # Background tasks
    "arq>=0.26",

    # Logging
    "structlog>=24.4",

    # Document processing
    "pdfplumber>=0.11",
    "PyMuPDF>=1.25",
    "Pillow>=11.0",
    "opencv-python-headless>=4.10",  # headless = smaller, no GUI deps

    # OCR
    "pytesseract>=0.3",

    # LLM / AI
    "anthropic>=0.45",   # Claude API

    # PDF generation
    "WeasyPrint>=62",

    # Rate limiting
    "fastapi-limiter>=0.1",

    # Error tracking — add when needed

    # Async HTTP client (for tests)
    "httpx>=0.28",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.3",
    "pytest-asyncio>=0.24",
    "pytest-cov>=5.0",
    "factory-boy>=3.3",
    "ruff>=0.7",
    "mypy>=1.13",
    "pre-commit>=4.0",  # See .pre-commit-config.yaml in repo root
]
```

> **Async note:** PyMuPDF, Tesseract, Pillow, OpenCV, and WeasyPrint are synchronous and CPU-heavy. They must never run in the API request handler — always delegate to Arq background tasks or `asyncio.to_thread()`. The API server stays responsive.

### 2.2 Frontend Packages (package.json)

```json
{
  "dependencies": {
    "react": "^19.0",
    "react-dom": "^19.0",
    "react-router-dom": "^7.0",

    "@tanstack/react-query": "^5.60",
    "zustand": "^5.0",

    "react-hook-form": "^7.54",
    "zod": "^3.24",
    "@hookform/resolvers": "^3.9",

    "lucide-react": "^0.460",

    "recharts": "^2.15",

    "@tanstack/react-table": "^8.20",
    "@tanstack/react-virtual": "^3.11",

    "sonner": "^1.7",

    "i18next": "^24.0",
    "react-i18next": "^15.1",
    "i18next-browser-languagedetector": "^8.0",

    "cmdk": "^1.0"
  },
  "devDependencies": {
    "typescript": "^5.7",
    "vite": "^6.0",
    "@vitejs/plugin-react": "^4.3",
    "@tailwindcss/vite": "^4.0",
    "tailwindcss": "^4.0",

    "@types/react": "^19.0",
    "@types/react-dom": "^19.0",

    "eslint": "^9.0",
    "prettier": "^3.4",
    "prettier-plugin-tailwindcss": "^0.6",

    "vitest": "^2.1",
    "@testing-library/react": "^16.1",
    "@testing-library/jest-dom": "^6.6",
    "jsdom": "^25.0",

    "playwright": "^1.49"
  }
}
```

> **Version notes:** always use latest stable versions at time of coding (React 19.x, Tailwind v4.x, latest shadcn/ui CLI). Check official docs at setup time — frontend ecosystem evolves fast; avoid outdated tutorials (many still teach Tailwind v3).

> **Local dev tip:** Although production deploys with Dockerfiles only, create a `docker-compose.yml` for local development to run PostgreSQL, Redis, and MinIO. This keeps your dev environment reproducible without installing services natively. The Dockerfiles are for building production images.

---

## 3. Design System — Brand Colors

| Role | Color | Hex | Usage |
|---|---|---|---|
| Sidebar background | Dark purple | `#1A1730` | Navigation area background, adds depth |
| Primary brand | Indigo purple | `#534AB7` | Primary action buttons, active selection, charts |
| Premium accent | Gold bronze | `#EF9F27` | Logo, highlighted data, rare details |
| Income | Deep green | `#3B6D11` | Revenue figures, positive indicators |
| Expense | Earth orange | `#993C1D` | Expense figures, mild warnings |
| Pending | Light yellow | bg `#FAEEDA` / text `#854F0B` | Unconfirmed invoices, intermediate status |
| Danger | Red | `#DC2626` | Delete actions, error states, destructive buttons |
| Info | Blue | `#2563EB` | Notifications, help text, informational banners |
| Surface | Light gray | `#F8F9FC` | Card backgrounds, page background |
| Border | Medium gray | `#E2E4E9` | Dividers, input borders, table borders |
| Text Primary | Near-black | `#1A1A2E` | Body text on light backgrounds |
| Text Muted | Gray | `#8E8EA0` | Secondary/helper text |

**Principle:** one strong brand color (dark purple) throughout + one rare accent (gold bronze) used selectively — professional, premium feel without visual noise.

### Accessibility Notes
- `#534AB7` on `#1A1730` (brand text on sidebar) has ~3.2:1 contrast — fails WCAG AA for small text. Use `#8B85D6` for sidebar text labels; reserve `#534AB7` for elements on light backgrounds.
- Semantic colors (green=income, orange=expense, red=danger, blue=info) avoid overlap to prevent user confusion.

### Tailwind v4 `@theme` Integration

```css
@theme {
  --color-brand-primary: #534AB7;
  --color-brand-sidebar: #1A1730;
  --color-brand-sidebar-text: #8B85D6;
  --color-brand-accent: #EF9F27;
  --color-income: #3B6D11;
  --color-expense: #993C1D;
  --color-pending-bg: #FAEEDA;
  --color-pending-text: #854F0B;
  --color-danger: #DC2626;
  --color-info: #2563EB;
  --color-surface: #F8F9FC;
  --color-border: #E2E4E9;
  --color-text-primary: #1A1A2E;
  --color-text-muted: #8E8EA0;
}
```

---

## 4. Overall Architecture

- **Modular monolith**: backend divided by domain module (`businesses`, `documents`, `transactions`, `employees`, `inventory`, `assets`, `bookings`, `reporting`...). Each module has its own models/schemas/routers/services, communicating via service interfaces.
- **Read-only cross-module access allowed** via a thin query layer. Writes go through the owning module's service. This avoids the event-soup problem for simple cross-cutting queries while preserving write boundaries.
- **Domain events**: important actions (invoice confirmed, salary paid, sale completed, appointment fulfilled...) fire internal events; other modules subscribe to react (e.g., auto-generate Transaction). Reduces hard coupling between modules.
- **Two-tier permission model**:
  - **Platform Admin** (Finoro admin) — platform-level super admin who can view/manage any business, manage users, system configuration, and access the admin panel. Independent of any business.
  - **Business User** — owns or is invited to a Business. Has a role within that business (owner/accountant/staff/viewer). `BusinessMember` links `User` to `Business`.
- **Multi-tenancy**: all data tables carry `business_id`. Platform admin data is scoped separately.
- **Separate UIs**: The app delivers two distinct interfaces:
  - **Admin Panel** (`/admin`) — for Platform Admins: user management, business overview, system config, audit logs, announcements. Uses the same brand colors but different layout/navigation.
  - **Business App** (`/app/:businessId`) — for business users: all financial operations scoped to their business.
- **Industry via configuration, not code**: `IndustryTemplate` defines default categories, enabled modules, display terminology per industry. `Business` copies this config on creation and can customize further.
- **IndustryTemplate is versioned**: `version` + `created_at` fields allow existing businesses to apply updated template defaults without losing their customizations.
- **Module toggling**: enabled modules stored as a text array on `Business`, not as a separate join table — simpler queries, easier to toggle.
- **Cash vs Non-cash separation**: `Transaction.is_cash` ensures cash flow and P&L reports stay accurate (e.g., depreciation is non-cash).

### Database Design Patterns

These are hard to retrofit. Apply from day one.

#### UUID Primary Keys
- All primary keys use **UUID** (not auto-increment integers). Prevents IDOR attacks, enables future sharding, makes data merging safe.
- Exception: small lookup tables (e.g., `Role`, `IndustryTemplate`) may use small integers.
- All foreign keys must match the PK type of the referenced table.

#### Base Model Mixin (SQLAlchemy)
Every main table inherits from:

```python
class BaseModelMixin:
    id: uuid.UUID          # primary key
    business_id: uuid.UUID | None  # nullable for platform-level tables
    created_at: datetime    # auto-set on create
    updated_at: datetime    # auto-update on change
    created_by: uuid.UUID | None
    updated_by: uuid.UUID | None
    deleted_at: datetime | None  # soft delete
```

#### Soft Delete (Never Hard-Delete Financial Data)
- Every main table has `deleted_at`. Queries filter `WHERE deleted_at IS NULL` by default via SQLAlchemy `where_criteria`.
- Hard-delete only on join/lookup tables or after a grace period (e.g., "trash" folder for 30 days).
- AuditLog is **truly immutable** — no update, no delete. Append-only.

#### Hierarchical Categories
- Categories support parent/child via `parent_id` (self-referential FK). Even if MVP only uses flat categories, the schema must support trees.
- Required for: roll-up reports (e.g., "Expenses → Payroll → Salary"), hierarchical navigation.
- Query pattern: PostgreSQL recursive CTE (`WITH RECURSIVE`).

#### Database Index Strategy
Minimum indexes on every table:
- All `business_id` + `(business_id, created_at)` for time-range queries
- `Transaction`: `(business_id, transaction_date)`, `(business_id, category_id)`
- `AuditLog`: `(business_id, table_name, record_id)`, `(created_at)`
- All `user_id`, `category_id`, `document_id` foreign keys

## 5. Core Modules (Domain Model)

| Module | Main Tables | Role |
|---|---|---|
| **Identity & Auth** | `User` | Platform-level identity (email, password, 2FA). A `User` can own/join multiple businesses or be a Platform Admin |
| **Business & Access** | `Business`, `BusinessMember`, `IndustryTemplate` | Tenant management, business-level roles (owner/accountant/staff/viewer), industry config |
| **Platform Admin** | `SystemConfig`, `AdminLog`, `Announcement` | Platform management, monitor all businesses, system settings, audit log |
| **Document & Extraction** | `Document`, `ExtractedData`, `ExtractedLineItem`, `VendorProfile` | Upload PDF/images, AI extraction, vendor learning from corrections. Extraction source tracked (`pdfplumber | claude | tesseract | manual`) + `confidence_score` — enables vendor swaps without data migration |
| **Transaction & Category** | `Transaction`, `Category`, `Tag` | Income/expense ledger, classification, free tagging |
| **Employee & Payroll** | `Employee`, `PayrollRecord` | HR management, salary calculation, auto-generated expenses |
| **Inventory** | `Item`, `StockMovement`, `StockLocation` | Stock tracking, average COGS, low-stock alerts |
| **Asset & Maintenance** | `Asset`, `MaintenanceRecord`, `MaintenanceSchedule`, `AssetStatusLog` | Equipment, maintenance schedules, due-date alerts |
| **Depreciation** | `DepreciationSchedule`, `DepreciationEntry` | Auto-depreciation, non-cash expense |
| **Booking/Appointment** | `Appointment` | Service booking (medical exams, haircuts, car repairs) |
| **Recipe/BOM** | `Recipe`, `RecipeIngredient` | Ingredient conversion for prepared food (F&B) |
| **Lease** | `LeaseContract` | Long-term rental contracts, periodic collection |
| **Reporting** | `DailySummary`, `Budget`, `RecurringRule`, `ReportDefinition` | Dashboard, P&L/cash flow reports, budgets, recurring transactions |
| **Audit & Logging** | `AuditLog` | Immutable log of every data change — who, what, when. Non-negotiable for financial compliance |
| **Bank & Reconciliation** | `BankAccount`, `BankTransaction`, `ReconciliationRun` | Connect bank accounts, import statements (SAF-T/CSV), match against transactions |
| **Customer / Contact** | `Customer`, `CustomerVisit`, `CustomerBalance` | Contact management, visit history, outstanding balance. Essential for clinic/salon verticals |
| **Notification & Alert** | `Notification`, `NotificationTemplate`, `NotificationPreference` | In-app + email alerts for pending invoices, low stock, maintenance due, salary due, appointment reminders |
| **Onboarding** | `OnboardingProgress`, `OnboardingStep` | First-run wizard: create business, import data, configure categories. Reduces churn |

---

### Cross-Cutting Features

These are not modules — they span every module and must be considered from the start.

| Feature | Priority | Scope |
|---|---|---|
| **Audit Trail** | **P0** | Every create/update/delete across all modules writes to `AuditLog`. Backend middleware or SQLAlchemy event listener |
| **Bulk Operations** | **P0** | Batch edit/delete/assign categories on transactions, items, employees. Must be built into TanStack Table from day one |
| **Mobile Responsive** | **P0** | Every UI must work at 375px width. Test on real mobile browsers before shipping |
| **Export** | **P1** | Export any table view to PDF/Excel/CSV. Reports to PDF. Add after data models stabilize |
| **Notifications** | **P1** | Event-driven: domain events → NotificationService → in-app toast + email. Start with in-app only |
| **Invoice Generation** | **P1** | Create & send invoices to customers (vs extracting from supplier invoices). Reuses Transaction + Document modules |
| **Global Search** | **P2** | Unified search across transactions, documents, employees, items, customers. Uses PostgreSQL full-text search or Meilisearch |
| **Keyboard Shortcuts** | **P2** | `Cmd+K` for command palette, `Ctrl+Enter` to save, `Esc` to cancel. Built with cmdk + mousetrap |

## 6. Implementation Roadmap

### Priority Legend
- **P0** — must ship before we can call it a viable product
- **P1** — important for core workflows, ship soon after P0
- **P2** — growth features that increase retention & power

| Phase | Priority | Content | Industries Ready |
|---|---|---|---|
| **Phase 0** | **P0** | Infrastructure, Docker (backend + frontend Dockerfiles), JWT auth, feature flags, **CI/CD setup** (GitHub Actions), **Arq + Redis**, **CORS config**, **base models** (UUID, soft delete, mixin), Admin panel, `User` model | — |
| **Phase 1** | **P0** | Business, IndustryTemplate, **Onboarding wizard**, **manual** Transaction + Category, **Audit Trail**, **Bulk Operations** | Platform foundation |
| **Phase 1.5** | **P1** | Document upload + AI extraction (pdfplumber → Claude API, human review UI), **Notifications** (pending invoices) | Platform foundation |
| **Phase 2** | **P0** | Inventory (Item, StockMovement, average COGS), low-stock alerts | ✅ Grocery, Restaurant |
| **Phase 3** | **P1** | Employee + Payroll | Platform |
| **Phase 4** | **P1** | Asset + Maintenance + Depreciation + **Customer Management** | ✅ Clinic/Dental |
| **Phase 5** | **P1** | Booking/Appointment + Recipe/BOM + **Invoice Generation** | ✅ Clinic, Restaurant |
| **Phase 6** | **P1** | Lease + RecurringRule + **Export** (PDF/Excel/CSV) | ✅ Rental |
| **Phase 7** | **P2** | Dashboard (P&L, cash flow, inventory, assets), **Global Search** | All |
| **Phase 8** | **P2** | Multi-user roles, budgets, tax reports, **Bank Reconciliation**, keyboard shortcuts | All |

### Strategic Decision: Narrow MVP Scope

Target **3 industries** for v1 instead of 7:
- **Grocery / Mini-mart** (inventory-heavy)
- **Restaurant / Coffee shop** (inventory + recipe/BOM)
- **Clinic / Dental** (appointment + assets)

This ensures deep domain fit. Remaining 4 industries (gas station, salon, garage, rental) added post-v1 based on feedback.

### Why Inventory Before Payroll
- Inventory is simpler, more predictable, and immediately valuable to the two largest MVP segments (grocery, restaurant)
- Payroll involves Vietnamese tax law (social insurance, PIT), prorated salaries, and legal compliance — defer this complexity
- Manual transaction entry ships first; AI extraction is layered on in Phase 1.5

---

## 7. Document Processing Pipeline

The key differentiator is AI-powered extraction from invoices. This section documents how the pipeline handles both PDF and image uploads.

### 7.1 Supported File Types

| Type | Extensions | Notes |
|---|---|---|
| PDF | `.pdf` | Extract text layer if present (pdfplumber). Scanned PDF → convert to images |
| Images | `.png`, `.jpg`, `.jpeg`, `.webp` | Phone photos of bills, screenshots |
| Not supported | `.heic`, `.bmp`, `.tiff`, `.gif` | Convert on frontend before upload, or reject with clear message |

### 7.2 Processing Flow

```
User uploads file (PDF/PNG/JPG/WEBP)
        │
        ▼
[1] FILE VALIDATION
    • Magic bytes check (not extension)
    • File size: max 10MB per file, 100MB/user/day
    • Virus scan (ClamAV)
        │
        ▼
[2] ROUTING
    ┌─── Is PDF? ──────────────────────┐
    │   ├─ Has text layer? → pdfplumber │
    │   └─ Scanned PDF → Pillow frames  │
    └─── Is image? ─────────────────────┘
        │
        ▼
[3] IMAGE PREPROCESSING (Pillow + OpenCV)
    • Convert to grayscale
    • Deskew (rotate if crooked)
    • Enhance contrast (CLAHE)
    • Crop white borders
    • Scale to 300 DPI equivalent
        │
        ▼
[4] OCR (Tesseract)
    • Extract text + bounding boxes
    • Language: Vietnamese + English
    • Fallback: cloud OCR (Google Vision / AWS Textract) if Tesseract quality < threshold
        │
        ▼
[5] LLM STRUCTURE EXTRACTION (Claude API)
    • Input: raw OCR text
    • Output: structured JSON with:
      - vendor_name, vendor_tax_id
      - invoice_date, due_date
      - line_items (description, quantity, unit_price, total)
      - subtotal, tax, grand_total
      - currency
    • Confidence score per field
    • Retry with different prompt if confidence < 0.6
        │
        ▼
[6] HUMAN REVIEW UI
    • Side-by-side: original image/PDF vs extracted data
    • User can edit any field
    • On confirm: create Transaction + link Document
    • On correction: save to VendorProfile for future learning
        │
        ▼
[7] VENDOR PROFILE LEARNING
    • Store vendor-specific extraction patterns
    • Next time same vendor: apply known mapping
```

### 7.3 Image Quality Warnings

Before processing, show a warning if:
- Image resolution < 800px on any side → "Ảnh quá mờ, vui lòng chụp lại" (Image too blurry, please retake)
- File size > 5MB → "Ảnh lớn, có thể xử lý chậm" (Large image, processing may be slow)
- Blur detected (Laplacian variance < threshold) → "Ảnh bị nhòe, vui lòng chụp lại" (Blurry image, please retake)

---

## 8. Pros, Cons & Risks

### Advantages

| # | Advantage | Why It Matters |
|---|---|---|
| 1 | **Single platform for all industries** | Business owners don't need separate tools for accounting, inventory, payroll, booking. One login, one UI |
| 2 | **AI invoice extraction** | Reduces manual data entry 10x. Biggest time-saver for business owners |
| 3 | **Multi-tenant architecture** | One deployment serves unlimited businesses. Lower operational cost per customer |
| 4 | **Industry via configuration, not code** | Adding a new industry = new template + categories. No backend changes needed |
| 5 | **Modular monolith** | Easier to develop than microservices, yet modules stay decoupled. Good balance for a small team |
| 6 | **Modern tech stack** | React 19 + FastAPI + PostgreSQL — fast development, excellent DX, easy to hire for |
| 7 | **Audit trail built-in** | Financial compliance from day one. Essential for tax reporting |
| 8 | **Vietnamese-first design** | Locale, language, tax rules, e-invoice format designed for VN market from day one |

### Disadvantages & Risks

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | **High complexity (15+ modules)** | Small team spreads thin, nothing ships | Strict MVP scope (3 industries, 4 phases). Resist feature creep |
| 2 | **AI extraction is unreliable** | Wrong amounts/dates erode user trust | Start with manual entry (Phase 1), add AI later (Phase 1.5). Always show extracted data for confirmation. Show confidence score |
| 3 | **Multi-industry is hard** | Generic config satisfies no one | Pick 3 industries and go deep. Delay the other 4 |
| 4 | **Vietnamese tax law complexity** | Payroll/tax modules may need constant updates | Consult a Vietnamese accountant before schema design. Build a tax rule engine, not hardcoded logic |
| 5 | **Competition (MISA, Fast, 1Office)** | Established players with existing customers | Differentiate on AI extraction + multi-industry. Target micro-businesses they ignore |
| 6 | **Monolith failure domain** | One buggy module (e.g., extraction) can crash the whole app | Circuit breakers per module. Health checks. Feature flags to disable problematic modules |
| 7 | **Low-quality phone photos** | Users photograph crumpled receipts in bad lighting — OCR fails often | Clear upload guidelines + real-time image quality check on frontend before upload |
| 8 | **No offline mode** | Web only. Unstable internet = can't work | Future consideration: PWA with service worker for basic offline data entry |
| 9 | **PostgreSQL full-text search ceiling** | At scale, FTS slows down. Meilisearch adds infrastructure | Start with PostgreSQL FTS. Migrate to Meilisearch only when search latency > 500ms |

---

## 9. User Experience Gotchas (What Confuses Users)

These are common pain points in financial apps that cause frustration. Design the UI to avoid them from day one.

| # | Confusion | Root Cause | Solution in Design |
|---|---|---|---|
| 1 | **"Where did my transaction go?"** | User filtered by date/category and forgot. Or the filter persisted from a previous session | Show active filters prominently. "Clear all filters" button. Show total count vs filtered count. Persist filters only within session, not across sessions |
| 2 | **"I picked the wrong industry"** | Business has mixed activities (e.g., coffee shop that also sells beans wholesale) | Allow changing industry template later. Show sample categories for each industry during selection |
| 3 | **"What category should I choose?"** | Too many categories, or names are accounting-heavy (e.g., "Cost of Goods Sold") | Pre-populate industry-specific categories. Allow searching within category dropdown. Show recent/most-used categories first |
| 4 | **"Is this cash or non-cash?"** | Non-accountants don't understand the distinction | Explain in plain language: "Did this transaction involve actual money moving? (Yes = cash, No = non-cash like depreciation or credit)" |
| 5 | **"Why doesn't my bank balance match Finoro?"** | Transactions not reconciled. Or user entered amounts without tax | Show clear "unreconciled" badge on transactions. Explain: "This is your book balance, not bank balance" |
| 6 | **"I uploaded the wrong file"** | No way to delete or replace a document before AI processing | Allow cancel/deletion during processing. "Trash" folder with 30-day recovery window |
| 7 | **"The AI got the amount wrong"** | User doesn't trust the system after one bad extraction | Show confidence score. Highlight low-confidence fields in yellow. Let user correct and re-submit. Show improvement over time |
| 8 | **"I accidentally posted to the wrong business"** | Multi-business users | Require explicit business selection on every page load. Show active business name in a prominent colored header. Never auto-switch |
| 9 | **"The report numbers look wrong"** | Accounting vs cash-basis confusion. Or date range is wrong | Default date range to "This month". Add tooltip explaining what each number means. Show a "View transactions" link to drill down |
| 10 | **"I don't remember what I entered last week"** | No activity log visible to business users | Show mini feed of recent changes on dashboard. "Last edited by X, 2 hours ago" |
| 11 | **"The onboarding asked too many questions"** | Users want value before investment | Progressive onboarding: ask 3 questions, show dashboard with sample data, then guide to fill details |
| 12 | **"My internet dropped mid-entry"** | Form data lost | Auto-save drafts to localStorage. Recover unsaved form state on page reload |

---

## 10. Engineering Standards & Conventions

### 10.1 Monorepo Structure

```
finoro/
  backend/              # FastAPI app
    alembic/            # DB migrations
    app/
      modules/          # One folder per module (businesses, documents, transactions...)
        __init__.py
        models.py
        schemas.py
        router.py
        service.py
      core/             # Shared: config, security, db session, audit, events
      main.py
    tests/
      conftest.py
      factories/        # Test data factories
      modules/          # One test file per module
    Dockerfile
    pyproject.toml
  frontend/             # React + Vite app
    src/
      features/         # One folder per feature (transactions, dashboard, admin...)
      components/       # Shared/ui components
      hooks/
      lib/              # API client, utils, i18n config
      i18n/             # Translation files (en, vi)
    Dockerfile
    package.json
  docker/               # Dockerfiles for each service
  scripts/              # dev helpers (seed, reset-db, lint, test-all)
  Makefile              # Single entry point: `make dev`, `make test`, `make lint`
```

### 10.2 API Conventions

- **Response envelope**: every endpoint returns `{ data, error, meta }`
  - `meta` includes `page`, `per_page`, `total` for list endpoints
- **Error format**: `{ code: string, message: string, details?: any }` — never raw HTTP exceptions
- **Pagination**: all list endpoints support `?page=N&per_page=N` from day one
- **Sorting**: `?sort=field_name:asc|desc`
- **Filtering**: `?filter[key]=value` pattern
- **Naming**: snake_case for fields, plural for collection endpoints (`/api/v1/transactions`)
- **Versioning**: `/api/v1/` prefix on all routes

### 10.3 i18n — Vietnamese & English

The application supports **2 languages** from day one:

| Language | Code | Role |
|---|---|---|
| Vietnamese | `vi` | Secondary — user can switch to this |
| English | `en` | **Default** — fallback, international users, developer reference |

#### Frontend Implementation

- **Library**: `react-i18next` (mature, rich ecosystem) or `lingui` (smaller bundle, compile-time). Decision deferred to Phase 0 setup.
- **Every UI string** must go through `t()` wrapper. No hardcoded text anywhere. Retrofitting i18n later is extremely costly.
- **Language detection**: priority order:
  1. `localStorage.getItem("finoro-lang")` — user's saved preference from a previous session
  2. Browser's `navigator.language` — auto-detect if the user has `vi` or `en` set in their browser
  3. Fallback to `en` (default)
- **Language switcher**: a toggle in the sidebar/user menu. On selection, immediately update the UI and persist to `localStorage` so the choice survives page reloads and future visits.
- **Translation files** stored in `frontend/src/i18n/`: `en` files are complete (source of truth), `vi` files may have fewer keys — missing keys fall back to `en`.

```
src/i18n/
  index.ts          # i18n initialization + config
  locales/
    vi/
      common.json   # Shared UI strings (buttons, labels, nav)
      auth.json     # Login, register, forgot password
      transactions.json
      inventory.json
      employees.json
      documents.json
      dashboard.json
      errors.json   # Validation messages, error pages
      admin.json    # Admin panel strings
    en/
      common.json
      auth.json
      transactions.json
      ...
```

#### Backend Implementation

- **Validation errors**: Pydantic/Zod schemas return **i18n keys**, not hardcoded text. Example: `"error.required_field"` not `"This field is required"`.
- **Business logic errors**: custom exception classes carry an i18n key + optional parameters.
- **Response format**: `{ "error": { "code": "transaction.insufficient_funds", "message_key": "errors.insufficient_funds", "params": { "balance": 50000 } } }`
- Frontend resolves `message_key` against the active locale. This keeps the backend locale-agnostic.

#### Date, Number & Currency Formatting

| Locale | Date format | Currency | Number |
|---|---|---|---|
| `vi` | `dd/mm/yyyy` | `₫` suffix (e.g., `50.000₫`) | Period as thousand separator, comma as decimal |
| `en` | `MM/dd/yyyy` | `VND` prefix (e.g., `VND 50,000`) | Comma as thousand separator, period as decimal |

Implementation: use `Intl.DateTimeFormat` + `Intl.NumberFormat` on the frontend. Backend stores dates in UTC and numeric values as integers (VND has no decimals).

#### Translation Rules

- Always use ICU message format (supports pluralization, gender, interpolation): `"You have {{count}} transactions"` / `"Bạn có {{count}} giao dịch"`
- All user-facing strings are translatable. Exceptions: technical error codes, log messages, database constraints.
- Missing key in `vi` → fall back to `en`. Missing key in `en` → show the key itself (for easy debugging during development).

#### Open Decision

- [ ] Confirm i18n library: `react-i18next` vs `lingui`

### 10.4 Testing Strategy

| Layer | Tool | Scope |
|---|---|---|
| Backend unit | pytest | Service logic, validation schemas |
| Backend integration | pytest + httpx | API endpoints, DB queries, auth flows |
| Backend E2E | pytest | Full flows (upload → extract → confirm → report) |
| Frontend unit | vitest + testing-library | Hooks, utils, component render |
| Frontend E2E | Playwright | Critical user journeys (login, create transaction, run report) |

- **Factories**: shared test data factories (`backend/tests/factories/`) for common scenarios — a business with 50 transactions, an invoice with extracted data, etc.
- **Single command**: `make test` runs all layers

### 10.5 Security Guidelines

- **File upload**: validate by magic bytes (not extension), enforce size limits per file (10MB) and per user/day (100MB), scan with ClamAV sidecar
- **Auth**: JWT with refresh tokens, optional 2FA for Phase 1
- **Data isolation**: `business_id` filter enforced at the DB session/query level, not just route handlers — prevents accidental cross-tenant leaks
- **Secrets**: never commit `.env` files; use Docker secrets or env vars in production

### 10.6 Logging & Observability

- **Structured JSON logging**: use Python `structlog` (not `print` or raw `logging`) — machine-parseable, searchable in production
- **Request ID**: every request gets a unique ID propagated through the entire lifecycle (FastAPI → Celery → callbacks). Critical for debugging extraction pipeline failures
- **Audit logs**: business-level changes go to `AuditLog` table; system-level logs go to stdout (JSON)
- **Health endpoint**: `GET /api/v1/health` returns DB, Redis, object storage status for monitoring

### 10.7 Feature Flags

- **Storage**: store flags in DB (not env vars) so they can be toggled per-business or per-user without redeploy
- **Use cases**: "Enable AI extraction for beta users", "Show new dashboard layout to 10% of users", "Disable payroll module for grocery industry"
- **Implementation**: simple `FeatureFlag` table with `key`, `is_enabled`, `business_id` (nullable for global), `user_id` (nullable)

### 10.8 Frontend Architecture

#### API Client Layer
Single centralized client (`src/lib/api.ts`) with:

```typescript
// Interceptors for:
// - 401 → auto-refresh token → retry original request
// - 403 → redirect to unauthorized page
// - 500 → show generic error toast
// - Attach Authorization header on every request
// - Attach X-Request-ID for traceability
```

All feature modules import from this client — never call `fetch()` directly.

#### TanStack Query Cache Strategy

| Data | staleTime | Refetch Behavior |
|---|---|---|
| Transaction list | 30s | Invalidate on any mutation |
| Document list | 60s | Invalidate on upload |
| Category tree | Infinity | Manual refetch only |
| Dashboard KPIs | 5min | Background refetch |
| Employee list | 2min | Invalidate on payroll run |

#### State Boundaries

| Store | What it holds | Example |
|---|---|---|
| **TanStack Query** | Server data | Transactions, employees, inventory, documents |
| **Zustand** | UI state only | Sidebar open, active filters, modal state, draft form data, selected items |

Never duplicate server data in Zustand — it will get stale.

#### Route Structure (React Router v7)

```
/auth/login
/auth/register
/auth/forgot-password
/app/:businessId/dashboard
/app/:businessId/transactions
/app/:businessId/transactions/new
/app/:businessId/transactions/:id
/app/:businessId/inventory
/app/:businessId/employees
/app/:businessId/documents
/app/:businessId/settings
/admin                         → Platform admin
/admin/users
/admin/businesses
/admin/system
/admin/audit-log
```

#### Loading States & UX Patterns

Every page follows this priority: **Skeleton → Content → Error**.

| State | What to show | Implementation |
|---|---|---|
| **Initial load** (`isLoading`) | shadcn/ui `Skeleton` matching layout shape | `<Skeleton className="h-8 w-[250px]" />` |
| **Background refetch** (`isFetching`) | Slim progress bar at top of page | TanStack Query `isFetching` → `<TopLoader />` |
| **Empty state** (data.length === 0) | Illustration + CTA button | "No transactions yet. Create your first one." |
| **Error** (`isError`) | Error card with retry button | User-friendly message + retry action |
| **Mutation in progress** | Disabled button, spinner | React Hook Form `isSubmitting` |
| **Upload progress** | Progress bar with file name | Track upload % via axios `onUploadProgress` |

**Route-level loading**: every route is `React.lazy()` wrapped with `<Suspense fallback={<PageSkeleton />}>` — ensures navigation never shows a blank screen.

#### Performance Guidelines

| Rule | Why |
|---|---|
| **Code splitting** — each route is a separate chunk | Vite auto-splits by `import()`. Initial bundle < 150KB gzipped |
| **Virtual scrolling** for tables > 100 rows | `@tanstack/react-virtual` — only renders visible rows. Use for Transactions, Inventory, Employees |
| **CSS transitions over Framer Motion** for MVP | Framer Motion = 35KB gzipped. CSS `transition` covers 90% of needs (hover, fade, slide) |
| **Defer heavy imports** — Recharts, cmdk loaded on-demand | `React.lazy()` for dashboard/chart pages |
| **Avoid unnecessary re-renders** — Zustand selectors, React.memo for table rows | Transaction list re-renders only when data actually changes, not on unrelated state updates |
| **Optimistic updates** for common actions | Create transaction → show immediately in list, rollback on API error. TanStack Query `onMutate` |
| **Image lazy loading** for document previews | `<img loading="lazy" />` for uploaded bill images |

#### Bundle Size Budget

| Phase | Target (gzipped) | Notes |
|---|---|---|
| Login / Auth page | < 80KB | No charts, no table library |
| Dashboard (Phase 7) | < 200KB | Recharts adds ~50KB |
| Transaction list | < 150KB | TanStack Table + virtual |
| Full app initial load | < 250KB | Split across routes |

### 10.9 CORS & Rate Limiting

- **CORS**: allow only frontend domain in production. Use `fastapi.middleware.cors.CORSMiddleware`.
- **Rate limiting** (`fastapi-limiter`): 100 requests/min per user for general routes, 10 req/min for extraction endpoints. Returns `429 Too Many Requests`.

### 10.10 CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml
# Triggers: push to main, pull request
# Steps:
#   1. Backend: ruff check → mypy → pytest
#   2. Frontend: ESLint → tsc --noEmit → vitest
#   3. Build Docker images (backend + frontend)
#   4. Push to container registry
#   5. (Optional) Deploy to staging
```

### 10.11 Code Style

#### Backend (Python)
- **Modern typing only** (Python 3.10+):
  - `Optional[X]` → `X | None`
  - `Union[X, Y]` → `X | Y`
  - `List[X]` → `list[X]`
  - `Dict[X, Y]` → `dict[X, Y]`
  - `Tuple[X, Y]` → `tuple[X, Y]`
  - `Type[X]` → `type[X]`
  - Use `collections.abc` (`Sequence`, `Callable`, `Iterator`) instead of `typing`
  - Use `Self` return type for classmethods
  - Use `StrEnum` (Python 3.11+) instead of `class Str(str, Enum)`
- Use `zoneinfo` instead of `pytz`
- Pydantic v2 model syntax (not v1 `BaseSettings`)
- `from __future__ import annotations` in every file
- `async def` for all route handlers and DB sessions
- **Linting**: `ruff check --fix . && ruff format .`
- **Type checking**: `mypy --ignore-missing-imports`

#### Frontend (TypeScript/React)
- ESLint + Prettier for linting/formatting
- Named exports over default exports
- `const` over `let`, never `var`
- React 19 patterns only (no class components, no legacy lifecycle)
- `async/await` over raw promises
- `import type` for type-only imports
- `interface` over `type` for object shapes
- `strict: true` in tsconfig
- **No outdated tutorials** — always check official docs for the version being used

#### Version Policy
- Always use latest stable versions at time of installation
- Check official docs (not StackOverflow, not blog posts from previous years)
- Before adding a dependency, verify: (a) is it already in the project? (b) is the bundle impact acceptable? (c) is the package maintained?

---

## 11. Open Decisions

- [ ] Choose LLM/OCR provider for extraction pipeline (cost per document processed)
- [ ] Choose object storage solution (MinIO self-host vs S3/VN cloud service)
- [ ] Design full ERD (recommended before Phase 1 code) — includes `User`, `PlatformAdmin`, `AuditLog`, and `BusinessMember` role model
- [ ] Design Platform Admin panel routes and permission checks (separate from business-level auth)
- [ ] Design FastAPI + React directory structure by module (see Section 10.1 for baseline)
- [ ] Confirm depreciation method (straight-line, user-input useful_life)
- [ ] Research Vietnamese e-invoice integration (VAT invoice format) instead of raw PDF — important for VN market targeting

---

## 12. Current Implementation Status

### 12.1 Module Coverage Matrix

**Legend:** ✓ = implemented, ✗ = not started, — = not applicable

| # | Module | Backend Models | Backend Schemas | Backend Service | Backend Router | Backend Tests | Frontend Hooks | Frontend Pages | Frontend i18n | Sidebar Nav |
|---|--------|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 00 | Identity & Auth (identity) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| 01 | Business & Access (business) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | — |
| 02 | Transactions & Categories (transactions) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 03 | Document & Extraction (documents) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 04 | Inventory (inventory) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 05 | Employees & Payroll (employees) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 06 | Customers (customers) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 07 | Bookings / Appointments (bookings) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 08 | Leases (leases) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 09 | Feature Flags (feature_flags) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 10 | Onboarding (onboarding) | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| 11 | Notifications (notifications) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 12 | Recipes / BOM (recipes) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 13 | Assets & Maintenance (assets) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 14 | Banking (banking) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 15 | Reporting (reporting) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 16 | Admin (admin) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 17 | Audit (admin/audit-logs) | ✓ | — | — | ✓ | ✓ | — | ✓ | ✓ | ✓ |

### 12.2 Cross-Cutting Features

| Feature | Priority | Backend | Frontend | Notes |
|---------|:--------:|:-------:|:--------:|-------|
| Audit Trail | P0 | ✓ | ✓ | Middleware writes AuditLog; admin page shows logs |
| Multi-tenancy (`business_id`) | P0 | ✓ | ✓ | Enforced at query level |
| Soft Delete | P0 | ✓ | — | All models support; frontend uses `confirm()` dialog |
| JWT Auth (access + refresh) | P0 | ✓ | ✓ | Login/register/me endpoints |
| Feature Flags | P1 | ✓ | ✓ | Per-business toggles |
| API Response Envelope | P0 | ✓ | — | `{ data, error, meta }` format |
| i18n (en + vi) | P0 | — | ✓ | 195+ keys in each locale |
| Pagination | P0 | — | ✓ | Per-page params on list endpoints |
| Bulk Operations | P1 | ✗ | ✗ | Not started |
| Export (PDF/Excel/CSV) | P1 | ✗ | ✗ | Not started |
| Invoice Generation | P1 | ✗ | ✗ | Not started |
| Global Search | P2 | ✗ | ✗ | Not started |
| Bank Reconciliation | P2 | ✗ | ✗ | Not started |
| Multi-user Roles (RBAC) | P2 | ✗ | ✗ | Not started |
| Tax Reports | P2 | ✗ | ✗ | Not started |
| Budgets | P2 | ✓ | ✓ | Backend CRUD + frontend reporting page |
| Keyboard Shortcuts | P2 | — | ✗ | Not started |
| Mobile Responsive | P0 | — | ✗ | Basic layout exists but not tested at 375px |
| Offline Mode | P2 | — | ✗ | Not started |
| CI/CD Pipeline | P0 | ✗ | ✗ | No GitHub Actions yet |
| Docker Compose | P0 | ✗ | ✗ | No docker-compose.yml yet |

### 12.3 Counts

| Layer | Metric | Count |
|-------|--------|:-----:|
| **Backend** | Python files | 86 |
| | Integration tests | 142 |
| | Test pass rate | 100% |
| | Lint errors (ruff) | 0 |
| | Type errors (mypy) | 0 |
| **Frontend** | Feature modules | 18 |
| | Page components | 42 |
| | Hook files | 15 |
| | Unit tests | 4 |
| | ESLint errors | 0 |
| | TypeScript errors | 0 |
| **i18n** | English keys | 301 |
| | Vietnamese keys | 301 |

## 13. Recommended Next Steps

1. Draw **full ERD** (all tables in Section 5) to finalize schema before coding
2. Create **monorepo skeleton** with directory structure from Section 10.1 (empty `__init__.py` and `index.ts` files)
3. Set up **Makefile** with `make dev`, `make test`, `make lint` commands
4. Set up **Docker** dev environment with Dockerfiles for backend and frontend
5. Start coding **Phase 0 + Phase 1**
