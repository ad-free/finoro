from __future__ import annotations

import asyncio
import sys
from logging.config import fileConfig
from pathlib import Path

# Add backend/ to sys.path so app module is importable
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

# Import all models so Alembic detects them
import app.modules.admin.models  # noqa: F401
import app.modules.assets.models  # noqa: F401
import app.modules.audit.models  # noqa: F401
import app.modules.banking.models  # noqa: F401
import app.modules.bookings.models  # noqa: F401
import app.modules.business.models  # noqa: F401
import app.modules.customers.models  # noqa: F401
import app.modules.documents.models  # noqa: F401
import app.modules.employees.models  # noqa: F401
import app.modules.feature_flags.models  # noqa: F401
import app.modules.identity.models  # noqa: F401
import app.modules.inventory.models  # noqa: F401
import app.modules.leases.models  # noqa: F401
import app.modules.notifications.models  # noqa: F401
import app.modules.onboarding.models  # noqa: F401
import app.modules.recipes.models  # noqa: F401
import app.modules.reporting.models  # noqa: F401
import app.modules.transactions.models  # noqa: F401
from alembic import context
from app.core.base import Base
from app.core.config import settings

config = context.config
config.set_main_option("sqlalchemy.url", settings.database_url)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    context.configure(
        url=config.get_main_option("sqlalchemy.url"),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)
    await connectable.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
