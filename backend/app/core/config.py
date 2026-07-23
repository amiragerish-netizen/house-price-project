from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings, loaded from environment variables / .env file."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "House Price Prediction API"
    API_VERSION: str = "1.0.0"

    # Comma-separated list of allowed CORS origins
    CORS_ORIGINS: str = "http://localhost:5173"

    # Paths (relative to the backend/ working directory)
    MODEL_PATH: str = "models/house_price.pkl"
    LOCATIONS_PATH: str = "models/locations.json"
    METADATA_PATH: str = "models/model_metadata.json"

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
