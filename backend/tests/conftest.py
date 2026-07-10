from __future__ import annotations

import contextlib
import uuid
from collections.abc import AsyncGenerator

import asyncpg
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.base import Base
from app.core.config import settings
from app.core.security import create_access_token, hash_password

# Import all models to register them with Base.metadata before setup_db creates tables
from app.modules.admin.models import *  # noqa: F401, E402, F403
from app.modules.assets.models import *  # noqa: F401, E402, F403
from app.modules.audit.models import *  # noqa: F401, E402, F403
from app.modules.banking.models import *  # noqa: F401, E402, F403
from app.modules.bookings.models import *  # noqa: F401, E402, F403
from app.modules.business.models import *  # noqa: F401, E402, F403
from app.modules.customers.models import *  # noqa: F401, E402, F403
from app.modules.documents.models import *  # noqa: F401, E402, F403
from app.modules.employees.models import *  # noqa: F401, E402, F403
from app.modules.feature_flags.models import *  # noqa: F401, E402, F403
from app.modules.identity.models import *  # noqa: F401, E402, F403
from app.modules.inventory.models import *  # noqa: F401, E402, F403
from app.modules.leases.models import *  # noqa: F401, E402, F403
from app.modules.notifications.models import *  # noqa: F401, E402, F403
from app.modules.onboarding.models import *  # noqa: F401, E402, F403
from app.modules.recipes.models import *  # noqa: F401, E402, F403
from app.modules.reporting.models import *  # noqa: F401, E402, F403
from app.modules.transactions.models import *  # noqa: F401, E402, F403

TEST_DATABASE_URL = settings.database_url + "_test"


def _parse_database_url(url: str) -> dict[str, str | int]:
    prefix = "postgresql+asyncpg://"
    if url.startswith(prefix):
        url = url[len(prefix) :]
    user_pass, rest = url.split("@", 1)
    host_port, db = rest.split("/", 1)
    user, password = user_pass.split(":", 1)
    port: str | int
    if ":" in host_port:
        host, port_str = host_port.split(":", 1)
        port = int(port_str)
    else:
        host = host_port
        port = 5432
    return {"user": user, "password": password, "host": host, "port": port, "database": db}


_conn_params: dict[str, str | int] = _parse_database_url(TEST_DATABASE_URL)


async def seed_industry_template(db_session: AsyncSession) -> uuid.UUID:
    from app.modules.business.models import IndustryTemplate

    template_id = uuid.uuid4()
    template = IndustryTemplate(
        id=template_id,
        name="General",
        slug="general",
        enabled_modules=["inventory", "transactions", "customers"],
    )
    db_session.add(template)
    await db_session.commit()
    return template_id


async def _drop_all_tables() -> None:
    conn = await asyncpg.connect(**_conn_params)
    try:
        await conn.execute(
            "DO $$ DECLARE r RECORD; "
            "BEGIN FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') "
            "LOOP EXECUTE 'DROP TABLE IF EXISTS ' || quote_ident(r.tablename) || ' CASCADE'; "
            "END LOOP; END $$"
        )
    finally:
        await conn.close()


@pytest_asyncio.fixture(scope="session")
async def test_engine() -> AsyncGenerator[AsyncEngine, None]:
    engine = create_async_engine(TEST_DATABASE_URL, echo=False, poolclass=NullPool)
    yield engine
    await engine.dispose()


@pytest_asyncio.fixture(scope="session")
async def session_factory(test_engine: AsyncEngine) -> async_sessionmaker[AsyncSession]:
    return async_sessionmaker(test_engine, expire_on_commit=False)


@pytest_asyncio.fixture(scope="session")
async def setup_db(test_engine: AsyncEngine) -> AsyncGenerator[None, None]:
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await _drop_all_tables()


@pytest_asyncio.fixture(autouse=True)
async def clean_db(setup_db: None) -> AsyncGenerator[None, None]:
    yield
    conn = await asyncpg.connect(**_conn_params)
    try:
        await conn.execute(
            "DO $$ DECLARE r RECORD; "
            "BEGIN FOR r IN (SELECT tablename FROM pg_tables "
            "WHERE schemaname = 'public' AND tablename != 'alembic_version') "
            "LOOP EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE'; "
            "END LOOP; END $$"
        )
    finally:
        await conn.close()


@pytest_asyncio.fixture
async def db_session(
    session_factory: async_sessionmaker[AsyncSession],
    setup_db: None,
) -> AsyncGenerator[AsyncSession, None]:
    async with session_factory() as session:
        try:
            yield session
        finally:
            with contextlib.suppress(Exception):
                await session.close()


@pytest_asyncio.fixture
async def client(
    session_factory: async_sessionmaker[AsyncSession],
    setup_db: None,
) -> AsyncGenerator[AsyncClient, None]:
    from app.core.database import get_db
    from app.main import app

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        async with session_factory() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest_asyncio.fixture
async def auth_headers(
    session_factory: async_sessionmaker[AsyncSession],
    setup_db: None,
) -> dict[str, str]:
    from app.modules.identity.models import User

    async with session_factory() as session:
        user_id = uuid.uuid4()
        user = User(
            id=user_id,
            email="test@example.com",
            password_hash=hash_password("password123"),
            display_name="Test User",
            is_active=True,
        )
        session.add(user)
        await session.commit()
        token = create_access_token(str(user_id))
        return {"Authorization": f"Bearer {token}"}


@pytest_asyncio.fixture
async def admin_headers(
    session_factory: async_sessionmaker[AsyncSession],
    setup_db: None,
) -> dict[str, str]:
    from app.modules.identity.models import User

    async with session_factory() as session:
        user_id = uuid.uuid4()
        user = User(
            id=user_id,
            email="admin@example.com",
            password_hash=hash_password("password123"),
            display_name="Admin",
            is_active=True,
            is_platform_admin=True,
        )
        session.add(user)
        await session.commit()
        token = create_access_token(str(user_id))
        return {"Authorization": f"Bearer {token}"}
