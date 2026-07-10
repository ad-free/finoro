from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.errors import AppError
from app.modules.admin.router import router as admin_router
from app.modules.assets.router import router as assets_router
from app.modules.banking.router import router as banking_router
from app.modules.bookings.router import router as bookings_router
from app.modules.business.router import router as business_router
from app.modules.customers.router import router as customers_router
from app.modules.documents.router import router as documents_router
from app.modules.employees.router import router as employees_router
from app.modules.feature_flags.router import router as feature_flags_router
from app.modules.identity.router import router as auth_router
from app.modules.inventory.router import router as inventory_router
from app.modules.leases.router import router as leases_router
from app.modules.notifications.router import router as notifications_router
from app.modules.onboarding.router import router as onboarding_router
from app.modules.recipes.router import router as recipes_router
from app.modules.reporting.router import router as reporting_router
from app.modules.transactions.router import router as transactions_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    yield


app = FastAPI(
    title="Finoro API",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)


@app.exception_handler(AppError)
async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(status_code=exc.status, content={"code": exc.code, "message": exc.message})


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(business_router, prefix="/api/v1")
app.include_router(admin_router)
app.include_router(assets_router, prefix="/api/v1")
app.include_router(banking_router, prefix="/api/v1")
app.include_router(bookings_router, prefix="/api/v1")
app.include_router(customers_router, prefix="/api/v1")
app.include_router(documents_router, prefix="/api/v1")
app.include_router(employees_router, prefix="/api/v1")
app.include_router(feature_flags_router, prefix="/api/v1")
app.include_router(inventory_router, prefix="/api/v1")
app.include_router(leases_router, prefix="/api/v1")
app.include_router(notifications_router, prefix="/api/v1")
app.include_router(onboarding_router, prefix="/api/v1")
app.include_router(recipes_router, prefix="/api/v1")
app.include_router(reporting_router, prefix="/api/v1")
app.include_router(transactions_router, prefix="/api/v1")


@app.get("/api/v1/health")
async def health() -> JSONResponse:
    return JSONResponse({"status": "ok"})
