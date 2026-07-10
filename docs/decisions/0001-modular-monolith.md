# ADR 1: Modular Monolith Architecture

**Status:** Accepted  
**Date:** 2025-01-01  

## Context

Finoro serves multiple industries with 19 domain modules (transactions, inventory, payroll, assets, bookings, etc.). The team is small. We needed an architecture that:
- Keeps modules decoupled and independently testable
- Avoids the operational complexity of microservices (service discovery, distributed transactions, eventual consistency)
- Allows extracting modules into separate services later if needed

## Decision

Adopt a **modular monolith**: a single codebase and deployment, with clear domain boundaries enforced at the code level.

- Each module has its own `models.py`, `schemas.py`, `service.py`, `router.py`
- **Reads** across module boundaries are allowed directly (importing models)
- **Writes** must go through the owning module's service layer
- Domain events handle cross-cutting concerns (e.g., "transaction created" → update daily summary)
- Modules are ordered 00–18 by dependency graph

## Alternatives Considered

| Alternative | Reason Rejected |
|---|---|
| **Flat Django-style** (no module boundaries) | Would lead to tight coupling; hard to extract later |
| **Microservices** | Too complex for a small team. Distributed transactions, service mesh, DevOps overhead |
| **Clean/Hexagonal Architecture** | Over-engineered for MVP. Can evolve toward this as needed |

## Consequences

- ✅ Simple deployment (one process, one Docker image)
- ✅ Fast inter-module communication (in-process)
- ✅ Easy to test — no service stubs needed for cross-module reads
- ❌ Cannot independently scale modules (not a concern for MVP)
- ❌ A buggy module can crash the whole process (mitigate with health checks and feature flags)
- ✅ Module extraction to a separate service is possible: extract `service.py` + `router.py` + models, add an API layer
