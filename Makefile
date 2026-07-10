.PHONY: help dev-backend dev-frontend lint-backend lint-frontend typecheck-backend \
        typecheck-frontend test-backend test-frontend lint typecheck test \
        migrate migration docker-up docker-down \
        pre-commit-install pre-commit-run

# ─── Colors ──────────────────────────────────────────────────────────────────
BOLD    := $(shell tput bold 2>/dev/null || echo "")
RED     := $(shell tput setaf 1 2>/dev/null || echo "")
GREEN   := $(shell tput setaf 2 2>/dev/null || echo "")
YELLOW  := $(shell tput setaf 3 2>/dev/null || echo "")
BLUE    := $(shell tput setaf 4 2>/dev/null || echo "")
MAGENTA := $(shell tput setaf 5 2>/dev/null || echo "")
CYAN    := $(shell tput setaf 6 2>/dev/null || echo "")
RESET   := $(shell tput sgr0 2>/dev/null || echo "")

# ─── Help ─────────────────────────────────────────────────────────────────────
help: ## Show this help
	@echo ""
	@echo "$(BOLD)$(CYAN)Finoro — Available targets$(RESET)"
	@echo "$(DIM)─────────────────────────────────────────$(RESET)"
	@awk 'BEGIN {FS = ":.*##"; group=""} \
		/^# @group / {group=$$0; sub(/^# @group /, "", group); printf "\n$(MAGENTA)%s:$(RESET)\n", group; next} \
		/^[a-zA-Z_-]+:.*## / { \
			cmd=$$1; sub(/:.*/, "", cmd); \
			desc=$$2; sub(/^ /, "", desc); \
			printf "  $(CYAN)%-22s$(RESET) %s\n", cmd, desc \
		}' $(MAKEFILE_LIST)
	@echo ""

# @group Backend
dev-backend: ## Start the FastAPI dev server (hot-reload on port 8000)
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

lint-backend: ## Lint and auto-fix Python files with ruff
	cd backend && uv run pre-commit run --all-files

typecheck-backend: ## Run mypy static type checking
	cd backend && uv run mypy --ignore-missing-imports --explicit-package-bases .

test-backend: ## Run all backend tests with pytest
	cd backend && uv run pytest

# @group Frontend
dev-frontend: ## Start the Vite dev server on port 5173
	cd frontend && npm run dev

lint-frontend: ## Lint frontend files with ESLint
	cd frontend && npm run lint

typecheck-frontend: ## Run TypeScript type checking
	cd frontend && npm run typecheck

test-frontend: ## Run all frontend tests with vitest
	cd frontend && npm run test

# @group All-in-one
lint: lint-backend lint-frontend ## Run all linters (back + front)

typecheck: typecheck-backend typecheck-frontend ## Run all type checkers

test: test-backend test-frontend ## Run all tests

# @group Database
migration: ## Create a new Alembic migration  (usage: make migration msg="desc")
	cd backend && alembic revision --autogenerate -m "$(msg)"

migrate: ## Apply pending migrations to the database
	cd backend && alembic upgrade head

# @group Docker
docker-up: ## Start all services (PostgreSQL, Redis, MinIO)
	docker compose up -d

docker-down: ## Stop and remove all containers
	docker compose down

# @group Tooling
pre-commit-install: ## Install pre-commit git hooks
	uv run pre-commit install

pre-commit-run: ## Run pre-commit checks on all files
	uv run pre-commit run --all-files
