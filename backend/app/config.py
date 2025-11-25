from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_ignore_empty=True,
        extra="ignore"  # Ignore extra fields from .env
    )

    # App
    APP_NAME: str = "Professional AI Blog"
    DEBUG: bool = False

    # Database (Supabase)
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: str  # Public anon key for client operations
    SUPABASE_SERVICE_ROLE_KEY: str  # Service role key for admin operations

    # AI Providers
    GEMINI_API_KEY: str | None = None
    GROQ_API_KEY: str | None = None

    # Default AI Model names
    DEFAULT_MODEL_PROVIDER: str = "gemini"
    GEMINI_MODEL: str = "models/gemini-2.5-flash"
    GROQ_MODEL: str = "llama3-70b-8192"


settings = Settings()
