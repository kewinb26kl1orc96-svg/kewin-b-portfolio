from functools import lru_cache
from pathlib import Path
from typing import List
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    PROJECT_NAME: str = "Kewin B Portfolio API"
    API_V1_PREFIX: str = "/api/v1"
    ENVIRONMENT: str = "development"  # development | test | production

    # Database: PostgreSQL in production; local SQLite fallback only for dev/test when unset
    DATABASE_URL: str = f"sqlite:///{(BASE_DIR / 'portfolio_dev.db').as_posix()}"

    # Security / JWT
    JWT_SECRET_KEY: str = ""
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:4780,http://127.0.0.1:4780,http://localhost:5173,http://127.0.0.1:5173"

    # Media storage
    STORAGE_PROVIDER: str = "local"  # local | cloudinary | s3
    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    PUBLIC_MEDIA_URL_PREFIX: str = "/media"
    MAX_IMAGE_SIZE_BYTES: int = 5 * 1024 * 1024
    MAX_PDF_SIZE_BYTES: int = 10 * 1024 * 1024

    # Optional Cloudinary settings
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    CLOUDINARY_FOLDER: str = "kewin-portfolio"

    # Optional S3-compatible storage settings
    S3_BUCKET: str = ""
    S3_REGION: str = "auto"
    S3_ENDPOINT_URL: str = ""
    S3_PUBLIC_BASE_URL: str = ""
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""

    # Optional SMTP notification settings for contact form
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_USE_TLS: bool = True
    CONTACT_NOTIFY_TO: str = ""

    # Optional initial admin provisioning (strictly from env, never hardcoded defaults)
    ADMIN_INITIAL_USERNAME: str = ""
    ADMIN_INITIAL_EMAIL: str = ""
    ADMIN_INITIAL_PASSWORD: str = ""

    # Rate limiting
    RATE_LIMIT_CONTACT_PER_MINUTE: int = 5
    RATE_LIMIT_LOGIN_PER_MINUTE: int = 10

    # Optional unified static frontend serving
    SERVE_FRONTEND: bool = False
    FRONTEND_DIST_DIR: str = str(BASE_DIR.parent / "frontend" / "dist")

    @field_validator("ENVIRONMENT")
    @classmethod
    def validate_env(cls, v: str) -> str:
        allowed = {"development", "test", "production"}
        val = v.lower().strip()
        if val not in allowed:
            raise ValueError(f"ENVIRONMENT must be one of {allowed}")
        return val

    @property
    def cors_origins(self) -> List[str]:
        origins = [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]
        return origins

    @property
    def effective_jwt_secret(self) -> str:
        if self.JWT_SECRET_KEY:
            if self.ENVIRONMENT == "production" and len(self.JWT_SECRET_KEY) < 32:
                raise RuntimeError("JWT_SECRET_KEY must be at least 32 characters in production.")
            return self.JWT_SECRET_KEY
        if self.ENVIRONMENT == "production":
            raise RuntimeError("JWT_SECRET_KEY environment variable must be set in production.")
        # Ephemeral dev-only fallback secret stored in process memory
        return "dev-only-ephemeral-change-in-env-before-production-32chars"

    @property
    def normalized_database_url(self) -> str:
        url = self.DATABASE_URL.strip()
        if self.ENVIRONMENT == "production" and url.startswith("sqlite"):
            raise RuntimeError("Production environment requires PostgreSQL DATABASE_URL.")
        # Render/Heroku often supply postgres://; normalize to postgresql+psycopg://
        if url.startswith("postgres://"):
            return "postgresql+psycopg://" + url[len("postgres://"):]
        if url.startswith("postgresql://") and "+psycopg" not in url:
            return "postgresql+psycopg://" + url[len("postgresql://"):]
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
