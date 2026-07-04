# ADR 5: Async SQLAlchemy + Arq Background Jobs

**Status:** Accepted  
**Date:** 2025-01-01  

## Context

The document processing pipeline (OCR, Claude API calls, PDF generation) involves CPU-heavy and I/O-bound operations. These must not block the API server. We needed an async-native stack for the API and a lightweight job queue for background work.

## Decision

- **API layer**: FastAPI + SQLAlchemy 2.0 async + asyncpg — fully non-blocking I/O
- **Background jobs**: Arq (not Celery) — Redis-backed, Python-native async job queue
- CPU-heavy tasks (PyMuPDF, Tesseract, Pillow, WeasyPrint) run in `asyncio.to_thread()` or as separate Arq jobs, never in the API request handler

## Alternatives Considered

| Alternative | Reason Rejected |
|---|---|
| **Celery + RabbitMQ/Redis** | Heavy dependency, requires workers and beat scheduler. Overkill for MVP workload. Arq is simpler and Python-native |
| **Sync SQLAlchemy** | Blocks the async event loop under load. Async is the standard for FastAPI |
| **Background tasks in FastAPI (BackgroundTasks)** | No retry, no persistence, no monitoring. Fine for email, not for document processing |
| **Huey** | Less maintained than Arq, smaller community |

## Consequences

- ✅ API server stays responsive during document processing
- ✅ Arq is simple: one Redis dependency, define jobs as async functions, enqueue with `await arq.enqueue_job()`
- ✅ Retries and failure handling built into Arq
- ❌ Sync libraries (Tesseract, WeasyPrint) require `asyncio.to_thread()` wrapping (manageable)
- ❌ Redis is an additional infrastructure dependency (already needed for rate limiting)
