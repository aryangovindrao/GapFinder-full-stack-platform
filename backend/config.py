from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./gapfinder.db"

    # LLM — provider auto-selected:
    #   GROQ_API_KEY set  → use Groq (cloud, free tier)
    #   GROQ_API_KEY empty → use Ollama (local)
    OLLAMA_HOST: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3"
    GROQ_API_KEY: Optional[str] = None
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    PH_API_TOKEN: Optional[str] = None
    SCRAPE_INTERVAL_HOURS: int = 6
    CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
