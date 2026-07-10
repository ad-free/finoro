from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    original_filename: str
    file_type: str
    file_size: int
    status: str
    created_at: datetime


class ExtractedDataResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    document_id: uuid.UUID
    vendor_name: str | None
    vendor_tax_id: str | None
    invoice_date: str | None
    due_date: str | None
    subtotal: int | None
    tax: int | None
    grand_total: int | None
    currency: str | None
    confidence_score: float | None
    extraction_source: str
    raw_text: str | None
    is_confirmed: bool


class ExtractedLineItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    description: str | None
    quantity: float | None
    unit_price: int | None
    total: int | None
    confidence_score: float | None


class DocumentDetailResponse(BaseModel):
    document: DocumentResponse
    extracted_data: ExtractedDataResponse | None = None
    line_items: list[ExtractedLineItemResponse] = []


class ConfirmExtractionRequest(BaseModel):
    category_id: str
    type: str = "expense"
    vendor_name: str | None = None
    description: str | None = None
    transaction_date: str | None = None
    amount: int | None = None
    is_cash: bool = True
