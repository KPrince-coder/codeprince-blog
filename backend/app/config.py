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

    # Frontend URLs
    FRONTEND_URL: str = "http://localhost:5173"  # Change to production URL in production
    
    # Cloudinary Configuration (for OG image generation)
    CLOUDINARY_CLOUD_NAME: str | None = None
    CLOUDINARY_API_KEY: str | None = None
    CLOUDINARY_API_SECRET: str | None = None
    CLOUDINARY_BASE_TEMPLATE: str = "modern-blue"  # Default OG template (fallback)
    
    # Email Service (Gmail SMTP)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 465
    SMTP_USERNAME: str | None = None  # Your Gmail address
    SMTP_PASSWORD: str | None = None  # Gmail App Password
    SMTP_FROM_EMAIL: str | None = None  # Sender email (usually same as username)
    SMTP_FROM_NAME: str = "Professional AI Blog" 
    
    # AI Providers
    GEMINI_API_KEY: str | None = None
    GROQ_API_KEY: str | None = None

    # Default AI Model names
    DEFAULT_MODEL_PROVIDER: str = "gemini"
    GEMINI_MODEL: str = "models/gemini-2.5-flash"
    GROQ_MODEL: str = "llama3-70b-8192"


settings = Settings()
