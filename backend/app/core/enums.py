from __future__ import annotations

from enum import StrEnum


class TransactionType(StrEnum):
    INCOME = "income"
    EXPENSE = "expense"


class StockMovementType(StrEnum):
    IN = "in"
    OUT = "out"
    ADJUSTMENT = "adjustment"


class DocumentStatus(StrEnum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    EXTRACTED = "extracted"
    CONFIRMED = "confirmed"
    FAILED = "failed"


class AppointmentStatus(StrEnum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"


class PayrollStatus(StrEnum):
    DRAFT = "draft"
    PAID = "paid"
    CANCELLED = "cancelled"


class LeaseStatus(StrEnum):
    ACTIVE = "active"
    EXPIRED = "expired"
    TERMINATED = "terminated"


class NotificationType(StrEnum):
    PENDING_INVOICE = "pending_invoice"
    LOW_STOCK = "low_stock"
    MAINTENANCE_DUE = "maintenance_due"
    SALARY_DUE = "salary_due"
    APPOINTMENT_REMINDER = "appointment_reminder"
