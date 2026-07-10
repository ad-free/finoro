from __future__ import annotations

import uuid
from collections.abc import Sequence
from pathlib import Path
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.crud_base import delete_entity, get_entity_or_error, list_entities
from app.core.errors import AppError
from app.modules.documents.models import Document, ExtractedData, ExtractedLineItem
from app.modules.transactions.models import Transaction


ALLOWED_TYPES = {"pdf", "png", "jpg", "jpeg", "webp"}


def _ensure_upload_dir(business_id: str) -> Path:
    path = Path(settings.upload_dir) / business_id
    path.mkdir(parents=True, exist_ok=True)
    return path


def _check_file_type(filename: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_TYPES:
        raise AppError("INVALID_FILE_TYPE", f"File type '.{ext}' not supported. Allowed: {', '.join(ALLOWED_TYPES)}")
    return ext


# --- Documents ---


async def upload_document(
    db: AsyncSession,
    business_id: uuid.UUID,
    filename: str,
    file_content: bytes,
    user_id: uuid.UUID,
) -> Document:
    file_type = _check_file_type(filename)
    file_size = len(file_content)

    if file_size > settings.max_upload_size_mb * 1024 * 1024:
        raise AppError("FILE_TOO_LARGE", f"File exceeds {settings.max_upload_size_mb}MB limit")

    upload_path = _ensure_upload_dir(str(business_id))
    unique_name = f"{uuid.uuid4()}.{file_type}"
    file_path = str(upload_path / unique_name)

    with open(file_path, "wb") as f:
        f.write(file_content)

    doc = Document(
        business_id=business_id,
        original_filename=filename,
        file_path=file_path,
        file_type=file_type,
        file_size=file_size,
        status="uploaded",
        uploaded_by=user_id,
        created_by=user_id,
    )
    db.add(doc)
    await db.flush()
    await db.refresh(doc)
    return doc


async def list_documents(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20, status: str | None = None
) -> tuple[Sequence[Document], int]:
    filters = []
    if status:
        filters.append(Document.status == status)
    return await list_entities(db, Document, business_id, page, per_page, filters, Document.created_at.desc())


async def get_document(db: AsyncSession, business_id: uuid.UUID, doc_id: uuid.UUID) -> Document:
    return await get_entity_or_error(db, Document, business_id, doc_id, "Document")


async def get_document_with_extraction(
    db: AsyncSession, business_id: uuid.UUID, doc_id: uuid.UUID
) -> tuple[Document, ExtractedData | None, list[ExtractedLineItem]]:
    doc = await get_entity_or_error(db, Document, business_id, doc_id, "Document")

    ext_result = await db.execute(select(ExtractedData).where(ExtractedData.document_id == doc_id))
    ext_data = ext_result.scalar_one_or_none()

    items: list[ExtractedLineItem] = []
    if ext_data:
        items_result = await db.execute(
            select(ExtractedLineItem).where(ExtractedLineItem.extracted_data_id == ext_data.id)
        )
        items = list(items_result.scalars().all())

    return doc, ext_data, items


async def delete_document(db: AsyncSession, business_id: uuid.UUID, doc_id: uuid.UUID) -> None:
    await delete_entity(db, Document, business_id, doc_id)


# --- Extraction Pipeline (placeholder) ---


async def trigger_extraction(db: AsyncSession, business_id: uuid.UUID, doc_id: uuid.UUID) -> ExtractedData:
    doc = await get_entity_or_error(db, Document, business_id, doc_id, "Document")
    if doc.status != "uploaded":
        raise AppError("INVALID_STATUS", "Document already processed")

    # Placeholder: mock extraction
    ext = ExtractedData(
        business_id=business_id,
        document_id=doc_id,
        vendor_name="Extracted Vendor",
        invoice_date="",
        grand_total=0,
        currency="VND",
        confidence_score=0.5,
        extraction_source="placeholder",
        is_confirmed=False,
        created_by=doc.uploaded_by,
    )
    db.add(ext)
    doc.status = "processing"
    await db.flush()
    await db.refresh(ext)

    # Simulate processing delay in background would use Arq
    doc.status = "extracted"
    ext.confidence_score = 0.5
    await db.flush()
    await db.refresh(ext)
    return ext


# --- Confirmation ---


async def confirm_extraction(
    db: AsyncSession,
    business_id: uuid.UUID,
    doc_id: uuid.UUID,
    user_id: uuid.UUID,
    category_id: uuid.UUID,
    tx_type: str = "expense",
    vendor_name: str | None = None,
    description: str | None = None,
    transaction_date: str | None = None,
    amount: int | None = None,
    is_cash: bool = True,
) -> Transaction:
    doc, ext_data, _ = await get_document_with_extraction(db, business_id, doc_id)

    if not ext_data:
        raise AppError("NO_EXTRACTION", "No extracted data found. Process extraction first.")

    if ext_data.is_confirmed:
        raise AppError("ALREADY_CONFIRMED", "Extraction already confirmed")

    tx = Transaction(
        business_id=business_id,
        category_id=category_id,
        type=tx_type,
        amount=amount or ext_data.grand_total or 0,
        description=description or ext_data.vendor_name,
        transaction_date=transaction_date or ext_data.invoice_date or "",
        is_cash=is_cash,
        vendor_name=vendor_name or ext_data.vendor_name,
        document_id=doc_id,
        status="confirmed",
        created_by=user_id,
    )
    db.add(tx)
    ext_data.is_confirmed = True
    doc.status = "confirmed"
    await db.flush()
    await db.refresh(tx)
    return tx
