# ADR 4: Soft Delete with Immutable Audit Log

**Status:** Accepted  
**Date:** 2025-01-01  

## Context

Financial regulations require data retention and auditability. Users should be able to recover accidentally deleted records. At the same time, the audit log must be tamper-proof.

## Decision

- **Soft delete** on all main operational tables via `deleted_at` timestamp
  - Queries filter `WHERE deleted_at IS NULL` by default (SQLAlchemy `where_criteria`)
  - Hard delete only on join/lookup tables (e.g., `transaction_tag`)
- **AuditLog is append-only**: no updates, no deletes. Tracks every create/update/delete with before/after values
- Deleted records are recoverable within 30 days (trash folder concept, future feature)

## Alternatives Considered

| Alternative | Reason Rejected |
|---|---|
| **Hard delete everywhere** | Violates financial compliance, no recovery path |
| **Deleted records in separate archive table** | Duplicates schema, complex queries. Soft delete is simpler |
| **Mutable audit log** | Defeats the purpose — audit must be immutable by definition |

## Consequences

- ✅ Recovery: users can restore accidentally deleted records
- ✅ Compliance: full audit trail of all data changes
- ✅ Simple queries: no separate archive tables to join
- ❌ All queries must filter `deleted_at IS NULL` (mitigate with default filter criteria on the model)
- ❌ Table bloat over time (mitigate with archiving old soft-deleted records after 30 days)
