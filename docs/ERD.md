# Finoro Entity Relationship Diagram

## Conventions

- All tables inherit from `BaseModelMixin`: `id` (UUID PK), `business_id`, `created_at`, `updated_at`, `created_by`, `updated_by`, `deleted_at`
- Soft delete via `deleted_at` on all financial/operational tables
- `business_id` omitted in ERD for brevity — every table except `audit_log`, `system_config`, `announcement` is scoped to a business
- Types: `UUID` = foreign key to another table, `str` = string, `int` = integer (VND × 100), `float` = decimal, `dict` = JSONB, `bool` = boolean

---

## 1. Identity Module

```mermaid
erDiagram
    user {
        uuid id PK
        str email UK
        str phone UK
        str password_hash
        str full_name
        bool is_active
        bool is_superadmin
        str preferred_language
    }
```

---

## 2. Business Module

```mermaid
erDiagram
    industry_template {
        uuid id PK
        str name
        str code UK
        str description
        dict default_categories
        dict default_tags
        dict settings_schema
        bool is_active
    }

    business {
        uuid id PK
        str name
        str tax_code
        str phone
        str email
        str address
        uuid industry_id FK
        str subscription_tier
        str status
        int data_retention_days
    }

    business_member {
        uuid id PK
        uuid business_id FK
        uuid user_id FK
        str role
        str status
        dict permissions
    }

    business_setting {
        uuid id PK
        uuid business_id FK
        str key
        dict value
    }

    business ||--o{ business_member : has
    business ||--o{ business_setting : has
    industry_template ||--o{ business : templates
    user ||--o{ business_member : "is member"
```

---

## 3. Transactions Module

```mermaid
erDiagram
    category {
        uuid id PK
        uuid parent_id FK
        str name
        str type
        str icon
        str color
        int sort_order
        bool is_active
        str industry_code
    }

    tag {
        uuid id PK
        str name
        str color
        bool is_active
    }

    transaction {
        uuid id PK
        uuid category_id FK
        str type
        int amount
        str date
        str description
        str reference_type
        uuid reference_id FK
        str payment_method
        str status
        uuid created_by FK
        uuid updated_by FK
    }

    transaction_tag {
        uuid transaction_id FK
        uuid tag_id FK
    }

    category ||--o{ category : "parent-child"
    category ||--o{ transaction : categorizes
    transaction ||--o{ transaction_tag : has
    tag ||--o{ transaction_tag : used_in
```

---

## 4. Documents Module

```mermaid
erDiagram
    document {
        uuid id PK
        str file_name
        str file_path
        str file_type
        int file_size
        str document_type
        str status
        uuid uploaded_by FK
        uuid transaction_id FK
        str ocr_status
        str extraction_status
    }

    extracted_data {
        uuid id PK
        uuid document_id FK
        str extraction_type
        dict raw_data
        dict validated_data
        str status
        uuid reviewed_by FK
    }

    extracted_line_item {
        uuid id PK
        uuid extracted_data_id FK
        str description
        int quantity
        int unit_price
        int total
        dict classification
    }

    vendor_profile {
        uuid id PK
        str name
        str tax_code
        str address
        str phone
        dict metadata
    }

    document ||--|| extracted_data : produces
    extracted_data ||--o{ extracted_line_item : contains
    document ||--o{ vendor_profile : "mentions"
```

---

## 5. Employees Module

```mermaid
erDiagram
    employee {
        uuid id PK
        str code UK
        str full_name
        str phone
        str email
        str position
        str department
        int base_salary
        str status
        str tax_id
        str bank_account
        str joined_at
        str left_at
    }

    payroll_record {
        uuid id PK
        uuid employee_id FK
        str period
        int gross_salary
        int deductions
        int net_salary
        dict breakdown
        str status
        uuid approved_by FK
        str paid_at
    }

    employee ||--o{ payroll_record : has
```

---

## 6. Inventory Module

```mermaid
erDiagram
    item {
        uuid id PK
        str name
        str sku
        str barcode
        uuid category_id FK
        str unit
        float current_stock
        float min_stock_level
        int cost_price
        int selling_price
        bool is_active
    }

    stock_location {
        uuid id PK
        str name
        str description
    }

    stock_movement {
        uuid id PK
        uuid item_id FK
        uuid location_id FK
        str type
        float quantity
        int unit_cost
        int total_cost
        str reference_type
        uuid reference_id FK
        str notes
        str moved_at
    }

    item ||--o{ stock_movement : "has movements"
    stock_location ||--o{ stock_movement : "at location"
```

---

## 7. Assets Module

```mermaid
erDiagram
    asset {
        uuid id PK
        str name
        str category
        str purchase_date
        int purchase_cost
        int useful_life_years
        int salvage_value
        int current_value
        str status
        str serial_number
        str location
        str notes
    }

    maintenance_record {
        uuid id PK
        uuid asset_id FK
        uuid schedule_id FK
        str performed_at
        str description
        int cost
        str vendor
        str notes
    }

    maintenance_schedule {
        uuid id PK
        uuid asset_id FK
        str name
        int frequency_days
        str last_done_at
        str next_due_at
        bool is_active
    }

    asset_status_log {
        uuid id PK
        uuid asset_id FK
        str previous_status
        str new_status
        str reason
    }

    depreciation_schedule {
        uuid id PK
        uuid asset_id FK
        str method
        int useful_life_years
        int salvage_value
        float annual_amount
        str start_date
        bool is_active
    }

    depreciation_entry {
        uuid id PK
        uuid schedule_id FK
        str period_start
        str period_end
        int amount
        bool booked
        str booked_at
        uuid transaction_id FK
    }

    asset ||--o{ maintenance_record : has
    asset ||--o{ maintenance_schedule : has
    asset ||--o{ asset_status_log : logs
    asset ||--o{ depreciation_schedule : depreciates
    depreciation_schedule ||--o{ depreciation_entry : generates
```

---

## 8. Bookings Module

```mermaid
erDiagram
    appointment {
        uuid id PK
        uuid customer_id FK
        str title
        str description
        str start_at
        str end_at
        str status
        uuid employee_id FK
        str notes
    }
```

---

## 9. Recipes Module

```mermaid
erDiagram
    recipe {
        uuid id PK
        str name
        uuid item_id FK
        float yield_quantity
        str yield_unit
        str instructions
        int cost_price
        int selling_price
    }

    recipe_ingredient {
        uuid id PK
        uuid recipe_id FK
        uuid item_id FK
        float quantity
        str unit
        float waste_percentage
    }

    recipe ||--o{ recipe_ingredient : contains
    item ||--o{ recipe : "produces"
    item ||--o{ recipe_ingredient : "used as ingredient"
```

---

## 10. Leases Module

```mermaid
erDiagram
    lease_contract {
        uuid id PK
        str property_name
        str tenant_name
        str start_date
        str end_date
        int monthly_rent
        int deposit_amount
        int payment_day
        str status
        str notes
    }
```

---

## 11. Reporting Module

```mermaid
erDiagram
    recurring_rule {
        uuid id PK
        str name
        str type
        uuid category_id FK
        int amount
        str description
        str frequency
        int interval_value
        str next_date
        str end_date
        bool is_active
    }

    budget {
        uuid id PK
        uuid category_id FK
        str period
        str period_start
        str period_end
        int amount
        str notes
    }

    daily_summary {
        uuid id PK
        str date
        int total_income
        int total_expense
        int net
        int transaction_count
        dict summary_data
    }

    report_definition {
        uuid id PK
        str name
        str type
        dict config
        bool is_scheduled
        str schedule_cron
    }
```

---

## 12. Audit Module

```mermaid
erDiagram
    audit_log {
        uuid id PK
        uuid business_id FK
        uuid user_id FK
        str action
        str table_name
        str record_id
        dict old_values
        dict new_values
        str ip_address
        str user_agent
        str request_id
    }
```

> `audit_log` is **append-only** — no updates or deletes permitted.

---

## 13. Banking Module

```mermaid
erDiagram
    bank_account {
        uuid id PK
        str account_name
        str account_number
        str bank_name
        str branch
        str swift_code
        bool is_active
    }

    bank_transaction {
        uuid id PK
        uuid bank_account_id FK
        str transaction_date
        str description
        str reference
        int debit_amount
        int credit_amount
        int balance
        uuid matched_transaction_id FK
    }

    bank_reconciliation {
        uuid id PK
        uuid bank_account_id FK
        str statement_period_start
        str statement_period_end
        int opening_balance
        int closing_balance
        int system_balance
        int difference
        str status
        str resolved_at
    }

    bank_account ||--o{ bank_transaction : has
    bank_account ||--o{ bank_reconciliation : reconciles
```

---

## 14. Customers Module

```mermaid
erDiagram
    customer {
        uuid id PK
        str name
        str phone
        str email
        str address
        str tax_code
        int total_purchases
        int loyalty_points
        str notes
        bool is_active
    }
```

---

## 15. Notifications Module

```mermaid
erDiagram
    notification {
        uuid id PK
        uuid user_id FK
        str type
        str title
        str body
        dict data
        bool is_read
        str read_at
    }

    notification_channel {
        uuid id PK
        uuid business_id FK
        str channel
        dict config
        bool is_active
    }

    notification_template {
        uuid id PK
        uuid business_id FK
        str type
        str channel
        str subject
        str body
    }
```

---

## 16. Onboarding Module

```mermaid
erDiagram
    onboarding_progress {
        uuid id PK
        uuid user_id FK
        str step
        str status
        dict data
        str completed_at
    }

    business_onboarding {
        uuid id PK
        uuid business_id FK
        str current_step
        dict steps_completed
        bool is_completed
        str completed_at
    }
```

---

## 17. Feature Flags Module

```mermaid
erDiagram
    feature_flag {
        uuid id PK
        uuid business_id FK
        str flag_key
        bool is_enabled
    }
```

---

## 18. Admin Module

```mermaid
erDiagram
    system_config {
        uuid id PK
        str key UK
        dict value
        str description
    }

    announcement {
        uuid id PK
        str title
        str body
        str severity
        str target_roles
        str published_at
        str expires_at
    }

    admin_log {
        uuid id PK
        uuid admin_id FK
        str action
        str target_type
        uuid target_id FK
        dict details
    }
```

---

## Cross-Module Relationships

```mermaid
erDiagram
    business ||--o{ transaction : records
    business ||--o{ document : uploads
    business ||--o{ employee : employs
    business ||--o{ item : stocks
    business ||--o{ asset : owns
    business ||--o{ customer : serves
    business ||--o{ lease_contract : manages
    business ||--o{ recipe : creates
    business ||--o{ appointment : schedules
    business ||--o{ bank_account : links

    transaction ||--o{ document : "has receipts"
    transaction ||--o{ bank_transaction : "matched to"
    transaction ||--o{ category : belongs_to
    transaction ||--o{ tag : tagged_with

    employee ||--o{ appointment : "assigned to"
    item ||--o{ stock_movement : tracked
    item ||--o{ recipe_ingredient : "used in"
    item ||--o{ recipe : produced_as

    user ||--o{ notification : receives
    user ||--o{ business_member : "belongs to"
    user ||--o{ onboarding_progress : tracks
```
