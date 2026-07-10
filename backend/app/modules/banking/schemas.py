from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class BankAccountCreate(BaseModel):
    account_name: str
    account_number: str
    bank_name: str
    branch: str | None = None
    swift_code: str | None = None


class BankAccountUpdate(BaseModel):
    account_name: str | None = None
    is_active: bool | None = None


class BankAccountResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    account_name: str
    account_number: str
    bank_name: str
    branch: str | None
    swift_code: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime | None


class BankTransactionCreate(BaseModel):
    transaction_date: str
    description: str | None = None
    reference: str | None = None
    debit_amount: int | None = None
    credit_amount: int | None = None
    balance: int | None = None


class BankTransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    bank_account_id: str
    transaction_date: str
    description: str | None
    reference: str | None
    debit_amount: int | None
    credit_amount: int | None
    balance: int | None
    matched_transaction_id: str | None
    created_at: datetime
