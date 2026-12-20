"""Application configuration loaded from environment variables and .env files."""

from __future__ import annotations

from typing import Literal

from pydantic import AliasChoices, Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEV_JWT_SECRET = "munshi-dev-jwt-secret-change-in-production"


class Settings(BaseSettings):
    """Runtime settings for the Munshi SaaS API."""

    model_config = SettingsConfigDict(
        env_prefix="MUNSHI_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        populate_by_name=True,
    )

    env: Literal["development", "production"] = "development"
    database_url: str = "sqlite:///./data/munshi.db"
    data_dir: str = "./data"
    jwt_secret: str = DEV_JWT_SECRET
    jwt_expire_minutes: int = 10080
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""
    razorpay_plan_pro: str = ""
    razorpay_plan_business: str = ""
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:3000"])
    rate_limit_per_minute: int = 30
    # Provider keys use their standard names (also accepted with the MUNSHI_ prefix).
    google_api_key: str | None = Field(
        default=None, validation_alias=AliasChoices("GOOGLE_API_KEY", "MUNSHI_GOOGLE_API_KEY")
    )
    groq_api_key: str | None = Field(
        default=None, validation_alias=AliasChoices("GROQ_API_KEY", "MUNSHI_GROQ_API_KEY")
    )
    # Supabase Storage keeps durable copies of each user's warehouse (needed on free hosts with no disk)
    supabase_url: str | None = Field(default=None, validation_alias=AliasChoices("SUPABASE_URL", "MUNSHI_SUPABASE_URL"))
    supabase_secret_key: str | None = Field(
        default=None, validation_alias=AliasChoices("SUPABASE_SECRET_KEY", "MUNSHI_SUPABASE_SECRET_KEY")
    )
    storage_bucket: str = "warehouses"
    # Password reset emails (see munshi/mailer.py)
    app_url: str = "http://localhost:3000"
    email_from: str = "Munshi <hello@munshi.shop>"
    resend_api_key: str | None = Field(default=None, validation_alias=AliasChoices("RESEND_API_KEY", "MUNSHI_RESEND_API_KEY"))
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    # Who may open /admin (JSON list of emails), e.g. MUNSHI_ADMIN_EMAILS='["you@gmail.com"]'
    admin_emails: list[str] = Field(default_factory=list)
    # Keep-alive: free Render instances sleep after 15 idle minutes, so the API pings its own public
    # URL. Uses MUNSHI_KEEPALIVE_URL if set, else Render's RENDER_EXTERNAL_URL + /readyz. Off when neither is set.
    keepalive_url: str | None = None
    render_external_url: str | None = Field(default=None, validation_alias=AliasChoices("RENDER_EXTERNAL_URL"))
    keepalive_interval_seconds: int = 600
    # Free Groq models for reading photos of bills/registers and for voice questions
    vision_model: str = "qwen/qwen3.8-27b"
    speech_model: str = "whisper-large-v3-turbo"
    llm_provider: Literal["groq", "gemini"] | None = None
    model: str | None = None

    @model_validator(mode="after")
    def _production_secrets(self) -> Settings:
        """Refuse to start in production with a guessable JWT secret.

        Billing may stay unconfigured at launch: without a webhook secret the webhook endpoint
        answers 503, so no unsigned or forged event can ever change a plan.
        """
        if self.env == "production" and (self.jwt_secret == DEV_JWT_SECRET or len(self.jwt_secret) < 32):
            raise ValueError("MUNSHI_JWT_SECRET must be set to a random string of 32+ characters")
        return self
