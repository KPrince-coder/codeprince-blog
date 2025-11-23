from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_ignore_empty=True)

    # App
    APP_NAME: str = "Professional AI Blog"
    DEBUG: bool = False

    # Database (Supabase)
    SUPABASE_URL: str
    SUPABASE_KEY: str

    # AI Providers
    # We support multiple providers. Set the API key for the one you want to use.
    GEMINI_API_KEY: str | None = None
    GROQ_API_KEY: str | None = None

    # Default AI Model names
    DEFAULT_MODEL_PROVIDER: str = "gemini"  # or "groq"
    GEMINI_MODEL: str = "models/gemini-2.5-flash"
    GROQ_MODEL: str = "llama3-70b-8192"


settings = Settings()
