#!/bin/bash
set -e
echo "Dropping and recreating finoro database..."
psql -U finoro -d postgres -c "DROP DATABASE IF EXISTS finoro;"
psql -U finoro -d postgres -c "CREATE DATABASE finoro;"
echo "Running migrations..."
cd backend
alembic upgrade heads
echo "Done."
