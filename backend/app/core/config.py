from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Application
    app_name: str = "Finoro API"
    environment: str = "development"
    debug: bool = False
    log_level: str = "INFO"
    secret_key: str = "change-me-in-production"

    # Database
    database_url: str = "postgresql+asyncpg://finoro:finoro@localhost:5432/finoro"
    redis_url: str = "redis://localhost:6379/0"

    # Auth
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    # CORS
    allowed_origins: list[str] = ["http://localhost:5173"]

    # S3 / MinIO
    s3_endpoint_url: str | None = None
    s3_access_key: str | None = None
    s3_secret_key: str | None = None
    s3_bucket: str = "finoro-documents"

    # AI / OCR
    claude_api_key: str | None = None

    # Uploads
    max_upload_size_mb: int = 10
    max_upload_per_day: int = 100
    upload_dir: str = "uploads"


settings = Settings()
