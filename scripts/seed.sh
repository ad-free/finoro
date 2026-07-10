#!/bin/bash
set -e
echo "Running seed data..."
cd backend
PYTHONPATH=. python -c "
from app.core.config import settings
from app.core.database import engine
from sqlalchemy import text
import asyncio

async def seed():
    async with engine.connect() as conn:
        # Add seed data here as needed
        print('Seed data placeholders - implement per module')
        await conn.commit()

asyncio.run(seed())
"
echo "Done."
