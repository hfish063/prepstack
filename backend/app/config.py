from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    CLERK_SECRET_KEY: str
    OPENAI_API_KEY: str
    JUDGE0_URL: str
    FRONTEND_URL: str = "http://localhost:3000"
    OPENAI_MODEL: str = "gpt-6-luna"
    LOG_LEVEL: str = "WARN"

    model_config = SettingsConfigDict(env_file=".env")


@lru_cache
def get_settings():
    return Settings()
