# ADR 7: Two-Tier Permission Model

**Status:** Accepted  
**Date:** 2025-01-01  

## Context

Finoro serves two distinct user types: **Platform Admins** who manage the entire system, and **Business Users** who manage their own business. Business Users can have different roles (owner, accountant, staff, viewer). The permission model must handle both tiers cleanly.

## Decision

- **Tier 1 — Platform Admin**: flagged by `User.is_superadmin`. Has access to `/admin/*` routes. Can manage any business, view system config, manage announcements, view audit logs
- **Tier 2 — Business User**: linked to one or more businesses via `BusinessMember` with a role:
  - `owner` — full control, can manage members
  - `accountant` — read/write access to financial data, no member management
  - `staff` — limited write access (create transactions, upload documents)
  - `viewer` — read-only access

## Alternatives Considered

| Alternative | Reason Rejected |
|---|---|
| **Flat role model** (single role per user) | Can't handle platform admins who may also be business users |
| **RBAC with generic roles** | Over-engineered for 5 roles. Fine-grained permissions are rare in 80% of operations |
| **No permissions (all users equal)** | Impossible — platform admin powers must be separate from business operations |

## Consequences

- ✅ Clear separation: admin routes check `is_superadmin`, business routes check `BusinessMember.role`
- ✅ A Platform Admin can also be a Business User (e.g., Finoro staff testing the product)
- ✅ Simple role checks: middleware extracts `(user, business_member)` from the token, passes to route handlers
- ❌ Fine-grained permissions (e.g., "can export but not delete") require additional checks — add when needed, not upfront
- ❌ Multi-business users need explicit business selection on each request (mitigate with session-based active business)
