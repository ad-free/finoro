# Finoro Architecture

## Overview

Finoro is a **modular monolith** — a single deployment serving all businesses, with clear domain boundaries enforced at the code level. 19 modules communicate through service interfaces and domain events, not direct DB access across module boundaries.

Two distinct UIs share the same backend:
- **Admin Panel** (`/admin`) — platform-level management
- **Business App** (`/app/:businessId`) — per-business financial operations

---

## System Context

```mermaid
C4Context
    Person(business_owner, "Business Owner", "Small business owner managing finances")
    Person(accountant, "Accountant", "Handles bookkeeping & payroll")
    Person(admin, "Platform Admin", "Finoro system administrator")

    System(finoro, "Finoro", "Multi-industry financial management platform")

    System_Ext(claude, "Claude API", "AI invoice data extraction")
    System_Ext(email, "Email Service", "Transactional emails (Brevo/SES)")
    System_Ext(minio, "Object Storage", "Invoice PDF/image storage")

    Rel(business_owner, finoro, "Records transactions, uploads invoices, views reports")
    Rel(accountant, finoro, "Manages payroll, reconciles accounts")
    Rel(admin, finoro, "Manages users, businesses, system config")

    Rel(finoro, claude, "Sends OCR text for structured extraction")
    Rel(finoro, email, "Sends notifications, invoice PDFs")
    Rel(finoro, minio, "Stores/retrieves uploaded documents")
```

---

## Container Diagram

```mermaid
C4Container
    Person(user, "User", "Business owner, accountant, or platform admin")

    System_Boundary(finoro, "Finoro") {
        Container(spa, "React SPA", "React 19, TypeScript, TanStack Query", "Single-page application served by Nginx")
        Container(api, "FastAPI", "Python 3.12, FastAPI, SQLAlchemy 2.0 async", "REST API at /api/v1/*")
        ContainerDb(pg, "PostgreSQL 16", "Primary database")
        ContainerDb(redis, "Redis 7", "Job queue (Arq), rate limiting, cache")
        Container(worker, "Arq Worker", "Background job processor", "Document processing, payroll calc, notifications")
    }

    System_Ext(claude, "Claude API", "Invoice extraction")
    System_Ext(minio, "MinIO", "Object storage")
    System_Ext(email, "Email Service", "Notifications")

    Rel(user, spa, "Uses", "HTTPS")
    Rel(spa, api, "API calls", "/api/v1/*")
    Rel(api, pg, "Read/write", "asyncpg")
    Rel(api, redis, "Enqueue jobs, rate limit", "redis-py")
    Rel(worker, pg, "Read/write", "asyncpg")
    Rel(worker, redis, "Dequeue jobs", "arq")
    Rel(worker, claude, "Extract invoice data", "HTTP")
    Rel(worker, minio, "Store/retrieve documents", "S3 API")
    Rel(api, minio, "Upload documents", "S3 API")
    Rel(api, email, "Send notifications", "SMTP/API")
```

---

## Module Dependency Graph

Modules are ordered by dependency (00–18). A module may **read** from any lower-numbered module's tables, but **writes** must go through the owning module's service.

```mermaid
flowchart LR
    subgraph Core["Core Infrastructure"]
        direction LR
        C1["config.py"]
        C2["database.py"]
        C3["security.py"]
        C4["base.py"]
    end

    subgraph Modules["Domain Modules (ordered by dependency)"]
        direction TB
        M00["00. Identity<br/>User, Auth"]
        M01["01. Business<br/>Business, IndustryTemplate"]
        M02["02. Admin<br/>SystemConfig, Announcement"]
        M03["03. Transactions<br/>Transaction, Category, Tag"]
        M04["04. Documents<br/>Document, Extraction"]
        M05["05. Employees<br/>Employee, Payroll"]
        M06["06. Inventory<br/>Item, StockMovement"]
        M07["07. Assets<br/>Asset, Depreciation"]
        M08["08. Bookings<br/>Appointment"]
        M09["09. Recipes<br/>Recipe, BOM"]
        M10["10. Leases<br/>LeaseContract"]
        M11["11. Reporting<br/>Budget, DailySummary"]
        M12["12. Audit<br/>AuditLog"]
        M13["13. Banking<br/>BankAccount, Reconciliation"]
        M14["14. Customers<br/>Customer"]
        M15["15. Notifications<br/>Notification"]
        M16["16. Onboarding<br/>OnboardingProgress"]
        M17["17. Feature Flags<br/>FeatureFlag"]
    end

    M00 --> M01
    M00 --> M02
    M01 --> M03
    M01 --> M04
    M01 --> M05
    M01 --> M06
    M01 --> M07
    M01 --> M08
    M01 --> M09
    M01 --> M10
    M01 --> M11
    M01 --> M13
    M01 --> M14
    M01 --> M15
    M01 --> M16
    M01 --> M17
    M03 --> M11
    M03 --> M13
    M04 --> M03
    M06 --> M09
    M07 --> M03
    M07 --> M11
    M05 --> M03
    M08 --> M14
    M10 --> M03
    M13 --> M03
```

---

## Data Flow: Document Processing Pipeline

This is finoro's key differentiator — AI-powered invoice extraction.

```mermaid
sequenceDiagram
    actor User
    participant SPA as React SPA
    participant API as FastAPI
    participant Redis as Redis
    participant Worker as Arq Worker
    participant Claude as Claude API
    participant MinIO as MinIO
    participant DB as PostgreSQL

    User->>SPA: Upload invoice (PDF/PNG/JPG)
    SPA->>API: POST /api/v1/documents/upload
    API->>MinIO: Store original file
    API->>DB: Create Document (status=pending)
    API->>Redis: Enqueue extraction job
    API->>SPA: { document_id, status: "processing" }

    SPA->>SPA: Poll status every 3s

    Worker->>Redis: Dequeue job
    Worker->>MinIO: Download file
    Worker->>Worker: Validate file (magic bytes, size)

    alt PDF with text layer
        Worker->>Worker: Extract text via pdfplumber
    else Scanned PDF or Image
        Worker->>Worker: Preprocess (deskew, contrast, grayscale)
        Worker->>Worker: OCR via Tesseract (vi + en)
    end

    Worker->>Claude: Send OCR text for structured extraction
    Claude->>Worker: { vendor, date, line_items, totals }

    Worker->>DB: Create ExtractedData + ExtractedLineItems
    Worker->>DB: Update Document (status=ready_for_review)
    Worker->>Redis: Store confidence score

    SPA->>API: Poll status
    API->>SPA: { status: "ready_for_review", data: {...} }

    User->>SPA: Review & confirm extracted data
    SPA->>API: POST /api/v1/documents/{id}/confirm
    API->>DB: Create Transaction + link Document
    API->>DB: Update Document (status=confirmed)
    API->>Worker: (optional) Update VendorProfile for learning
```

---

## Deployment Architecture

```mermaid
flowchart LR
    subgraph Internet
        Browser["Browser"]
    end

    subgraph Docker_Host["Docker Host"]
        subgraph Network["finoro_network"]
            Nginx["Nginx (Frontend)<br/>Port 80"]
            API["FastAPI (Backend)<br/>Port 8000"]
            Worker["Arq Worker"]
            PG["PostgreSQL 16<br/>Port 5432"]
            Redis["Redis 7<br/>Port 6379"]
            MinIO["MinIO<br/>Port 9000 (API) / 9001 (Console)"]
        end
    end

    Browser --> Nginx
    Nginx -->|"/api/*"| API
    Nginx -->|"/*"| Nginx
    API --> PG
    API --> Redis
    API --> MinIO
    Worker --> PG
    Worker --> Redis
    Worker --> MinIO
```

---

## Module Architecture (per module)

Each domain module follows a strict internal layering:

```
modules/{module}/
  models.py     # SQLAlchemy ORM models
  schemas.py    # Pydantic request/response schemas
  service.py    # Business logic (write operations)
  router.py     # FastAPI route handlers
```

**Rules:**
- `models.py` → `schemas.py` → `service.py` → `router.py` (one-directional)
- Cross-module reads: allowed via importing the other module's models directly
- Cross-module writes: must call the owning module's service layer
- Domain events: fired by service layer for cross-cutting concerns (e.g., transaction created → update daily summary)

---

## Key Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Architecture pattern | Modular monolith | Simpler ops than microservices, clearer boundaries than flat Django. Easy extraction later if needed |
| Primary keys | UUID v4 | Prevents IDOR, enables future sharding, safe data merging |
| Money storage | Integer (VND × 100) | Avoids float precision issues. VND has no subunit, but ×100 allows future subdivision |
| Soft delete | All main tables | Financial data must never be truly deleted. JOIN tables hard-deleted |
| ORM | SQLAlchemy 2.0 async | Mature async ORM, strong typing with Mapped annotations |
| Background jobs | Arq + Redis | Lighter than Celery, good enough for MVP. Python-native |
| API style | REST (not GraphQL) | Simpler caching, broad tooling support, well-understood by frontend |
| Auth | JWT + bcrypt | Stateless, easy to scale. Refresh tokens for UX |
| Multi-tenancy | business_id FK | Simple, row-level isolation. No schema-per-tenant complexity |
| Industry config | Data-driven (templates) | New industries = new data, not new code |
| Frontend state | TanStack Query + Zustand | Query for server data, Zustand for UI-only state. No duplication |
| CSS | Tailwind v4 with @theme | Zero JS config, CSS-first customization, small bundle |

---

## Conventions

See [AGENTS.md](../AGENTS.md) for code conventions. See [ERD.md](ERD.md) for the full entity relationship diagram. See [Finoro-Project-Plan.md](../Finoro-Project-Plan.md) for the complete roadmap and rationale.
