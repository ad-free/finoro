from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.core.errors import AppError
from app.modules.identity.models import User


async def register_user(db: AsyncSession, email: str, password: str, display_name: str) -> User:
    result = await db.execute(select(User).where(User.email == email))
    if result.scalar_one_or_none():
        raise AppError("EMAIL_TAKEN", "Email already registered", 409)

    user = User(
        email=email,
        password_hash=hash_password(password),
        display_name=display_name,
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)
    return user


async def authenticate_user(db: AsyncSession, email: str, password: str) -> User:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(password, user.password_hash):
        raise AppError("INVALID_CREDENTIALS", "Invalid email or password")

    if not user.is_active:
        raise AppError("ACCOUNT_DISABLED", "Account has been disabled")

    user.last_login_at = datetime.now(UTC)
    await db.flush()
    return user


def create_tokens(user_id: str) -> tuple[str, str]:
    access = create_access_token(user_id)
    refresh = create_refresh_token(user_id)
    return access, refresh


def refresh_tokens(refresh_token: str) -> tuple[str, str]:
    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise AppError("INVALID_TOKEN", "Invalid or expired refresh token")

    user_id = payload.get("sub")
    if not isinstance(user_id, str):
        raise AppError("INVALID_TOKEN", "Invalid token payload")

    return create_tokens(user_id)


async def get_user_by_id(db: AsyncSession, user_id: uuid.UUID) -> User | None:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()
