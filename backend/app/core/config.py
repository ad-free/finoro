from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    app_name: str = "Finoro API"
    debug: bool = False
    database_url: str = "postgresql+asyncpg://finoro:finoro@localhost:5432/finoro"
    redis_url: str = "redis://localhost:6379/0"
    secret_key: str = "change-me-in-production"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    allowed_origins: list[str] = ["http://localhost:5173"]
    s3_endpoint_url: str | None = None
    s3_access_key: str | None = None
    s3_secret_key: str | None = None
    s3_bucket: str = "finoro-documents"
    claude_api_key: str | None = None
    max_upload_size_mb: int = 10
    max_upload_per_day: int = 100


settings = Settings()
