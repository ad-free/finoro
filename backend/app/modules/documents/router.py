from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query, UploadFile
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.core.pagination import paginate
from app.modules.documents.schemas import (
    ConfirmExtractionRequest,
    DocumentDetailResponse,
    DocumentResponse,
    ExtractedDataResponse,
    ExtractedLineItemResponse,
)
from app.modules.documents.service import (
    confirm_extraction,
    delete_document,
    get_document_with_extraction,
    list_documents,
    trigger_extraction,
    upload_document,
)
from app.modules.identity.models import User

router = APIRouter(tags=["documents"])

ALLOWED_UPLOAD_MIME_PREFIXES = ("image/", "application/pdf")


@router.post("/businesses/{business_id}/documents/upload", response_model=DocumentResponse)
async def upload_document_endpoint(
    business_id: str,
    file: UploadFile,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    content = await file.read()
    doc = await upload_document(db, bid, file.filename or "unnamed", content, user.id)
    return doc


@router.get("/businesses/{business_id}/documents")
async def get_documents(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    docs, total = await list_documents(db, bid, page, per_page, status)
    return paginate([DocumentResponse.model_validate(d) for d in docs], total, page, per_page)


@router.get("/businesses/{business_id}/documents/{document_id}")
async def get_document_detail(
    business_id: str,
    document_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    did = parse_id(document_id)
    doc, ext_data, line_items = await get_document_with_extraction(db, bid, did)
    return DocumentDetailResponse(
        document=DocumentResponse.model_validate(doc),
        extracted_data=ExtractedDataResponse.model_validate(ext_data) if ext_data else None,
        line_items=[ExtractedLineItemResponse.model_validate(i) for i in line_items],
    )


@router.post("/businesses/{business_id}/documents/{document_id}/extract")
async def extract_document(
    business_id: str,
    document_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    did = parse_id(document_id)
    ext = await trigger_extraction(db, bid, did)
    return ExtractedDataResponse.model_validate(ext)


@router.post("/businesses/{business_id}/documents/{document_id}/confirm")
async def confirm_document_extraction(
    business_id: str,
    document_id: str,
    body: ConfirmExtractionRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    did = parse_id(document_id)
    tx = await confirm_extraction(
        db,
        bid,
        did,
        user.id,
        category_id=parse_id(body.category_id),
        tx_type=body.type,
        vendor_name=body.vendor_name,
        description=body.description,
        transaction_date=body.transaction_date,
        amount=body.amount,
        is_cash=body.is_cash,
    )
    return {"transaction_id": str(tx.id), "status": "confirmed"}


@router.delete("/businesses/{business_id}/documents/{document_id}")
async def delete_document_endpoint(
    business_id: str,
    document_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    did = parse_id(document_id)
    await delete_document(db, bid, did)
    return Response(status_code=204)
