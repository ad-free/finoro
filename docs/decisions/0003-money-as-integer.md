# ADR 3: Money as Integer (VND × 100)

**Status:** Accepted  
**Date:** 2025-01-01  

## Context

Financial systems must represent money accurately. Floating-point arithmetic causes rounding errors. VND has no official subunit (no "cents"), but we need precision for tax calculations and potential future subdivision.

## Decision

Store all monetary values as **integers representing VND × 100**.

- 50,000 VND → stored as `5000000`
- 1,000 VND → stored as `100000`
- All columns are `int` type in PostgreSQL
- Display formatting done on the frontend: `50.000₫` (vi) or `VND 50,000` (en)

## Alternatives Considered

| Alternative | Reason Rejected |
|---|---|
| **Float** | Rounding errors in arithmetic (e.g., `0.1 + 0.2 != 0.3`) — unacceptable for financial data |
| **Decimal/Numeric** | Slower than integer, more storage, requires handling precision in every query |
| **VND without ×100** (store as-is) | Locks us out of future subdivisions (e.g., if VND ever introduces a subunit, or for tax calculations requiring fractional amounts) |
| **Two integers (major + minor)** | More complex queries and joins. ×100 adds the same precision with simpler math |

## Consequences

- ✅ Exact arithmetic — no rounding errors
- ✅ Simple math: `SUM`, `GROUP BY`, comparisons all work with standard integer operations
- ✅ Frontend control over display formatting
- ❌ Requires all developers to remember the ×100 convention
  - **Mitigation applied**: shared helpers at `backend/app/core/money.py` and `frontend/src/lib/money.ts`
