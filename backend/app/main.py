from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import prediction as prediction_routes
from app.core.config import get_settings
from app.services import inference
from app.services.inference import ModelService
from app.utils.logging_config import setup_logging

setup_logging()
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: load the model pipeline once, keep it in memory for every request.
    service = ModelService(
        model_path=settings.MODEL_PATH,
        metadata_path=settings.METADATA_PATH,
        locations_path=settings.LOCATIONS_PATH,
    )
    service.load()
    inference.model_service = service

    yield

    # Shutdown: nothing to clean up for an in-memory scikit-learn pipeline.
    inference.model_service = None


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.API_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(prediction_routes.router)
