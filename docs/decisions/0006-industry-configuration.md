# ADR 6: Industry via Configuration

**Status:** Accepted  
**Date:** 2025-01-01  

## Context

Finoro targets 7+ industries (grocery, restaurant, clinic, gas station, salon, garage, rental). Duplicating code per industry would create a maintenance nightmare. We needed industries to differ by data, not code.

## Decision

Industry-specific behavior is driven by **data configuration**, not code branches.

- **`IndustryTemplate`** defines: default categories, enabled modules, display terminology
- **`Business`** copies the template on creation and can customize further
- **`Business.enabled_modules`** (text array) toggles which modules are active for a given business
- No `if industry == "restaurant"` conditionals in business logic
- `IndustryTemplate` is versioned — existing businesses can opt in to updated defaults without losing customizations

## Alternatives Considered

| Alternative | Reason Rejected |
|---|---|
| **Separate code per industry** | 7× code duplication. Bug fixes and features must be repeated. Maintenance nightmare |
| **Plugin system** | Over-engineered for 7 industries. Adds classloader complexity |
| **Feature flags only** | Doesn't cover category defaults, terminology, or module enablement per industry |

## Consequences

- ✅ Adding a new industry = insert a new template row. Zero code changes
- ✅ Industry-specific defaults without `if/else` branching anywhere
- ✅ Businesses can customize after creating from template — no lock-in
- ❌ Cannot handle industry-specific business logic that isn't data-driven (e.g., payroll tax rules for specific industries — handled by the tax rule engine, not industry templates)
- ❌ Template design must be thorough: missing categories or wrong defaults frustrate users
