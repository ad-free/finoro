.PHONY: dev-backend dev-frontend lint-backend lint-frontend typecheck-backend typecheck-frontend test-backend test-frontend docker-up docker-down

# Backend
dev-backend:
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

lint-backend:
	uv run pre-commit run --all-files

typecheck-backend:
	cd backend && uv run mypy --ignore-missing-imports --explicit-package-bases .

test-backend:
	cd backend && uv run pytest

# Frontend
dev-frontend:
	cd frontend && npm run dev

lint-frontend:
	cd frontend && npm run lint

typecheck-frontend:
	cd frontend && npm run typecheck

test-frontend:
	npm run test

# Docker
docker-up:
	docker compose up -d

docker-down:
	docker compose down

# Pre-commit
pre-commit-install:
	uv run pre-commit install

pre-commit-run:
	uv run pre-commit run --all-files

# All
lint: lint-backend lint-frontend
typecheck: typecheck-backend typecheck-frontend
test: test-backend test-frontend
