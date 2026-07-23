from fastapi import APIRouter, HTTPException

from app.schemas.prediction import HealthResponse, PredictionRequest, PredictionResponse
from app.services import inference
from app.services.preprocessing import request_to_dataframe

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    service = inference.model_service
    return HealthResponse(status="ok", model_loaded=bool(service and service.is_ready))


@router.get("/locations")
def get_locations() -> list[str]:
    """Returns the list of locations the frontend dropdown should offer."""
    service = inference.get_model_service()
    return sorted(service.allowed_locations)


@router.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest) -> PredictionResponse:
    service = inference.get_model_service()

    if not service.is_ready:
        raise HTTPException(status_code=503, detail="Model is not loaded yet.")

    row = request_to_dataframe(request, service.allowed_locations)

    try:
        price = service.predict(row)
    except Exception as exc:  # pragma: no cover - defensive guard
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc

    return PredictionResponse(predicted_price=price)
