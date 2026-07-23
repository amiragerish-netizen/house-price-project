import json
import logging
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)


class ModelService:
    """
    Holds the trained pipeline, its metadata, and the allowed-locations set
    in memory. Instantiated once at application startup (see app/main.py
    lifespan), so the pickle is never re-read on a per-request basis.
    """

    def __init__(self, model_path: str, metadata_path: str, locations_path: str):
        self.model_path = Path(model_path)
        self.metadata_path = Path(metadata_path)
        self.locations_path = Path(locations_path)

        self.pipeline = None
        self.uses_log1p: bool = False
        self.allowed_locations: set[str] = set()

    def load(self) -> None:
        if not self.model_path.exists():
            raise FileNotFoundError(
                f"Model file not found at '{self.model_path}'. "
                "Copy house_price.pkl from the notebook's output into backend/models/."
            )

        self.pipeline = joblib.load(self.model_path)
        logger.info("Loaded model pipeline from %s", self.model_path)

        if self.metadata_path.exists():
            with open(self.metadata_path, encoding="utf-8") as f:
                metadata = json.load(f)
            self.uses_log1p = bool(metadata.get("uses_log1p", False))
        else:
            logger.warning(
                "No metadata file found at '%s'; assuming uses_log1p=False.",
                self.metadata_path,
            )

        if self.locations_path.exists():
            with open(self.locations_path, encoding="utf-8") as f:
                locations = json.load(f)
            self.allowed_locations = {loc.strip().lower() for loc in locations}
        else:
            logger.warning("No locations file found at '%s'.", self.locations_path)

    @property
    def is_ready(self) -> bool:
        return self.pipeline is not None

    def predict(self, row: pd.DataFrame) -> float:
        if self.pipeline is None:
            raise RuntimeError("Model is not loaded yet.")

        raw_pred = self.pipeline.predict(row)[0]
        price = np.expm1(raw_pred) if self.uses_log1p else raw_pred
        return float(price)


model_service: ModelService | None = None


def get_model_service() -> ModelService:
    if model_service is None:
        raise RuntimeError("ModelService has not been initialized.")
    return model_service
