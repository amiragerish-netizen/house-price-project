import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    # Using a context manager triggers FastAPI's lifespan (startup/shutdown),
    # which is what actually loads the model into memory.
    with TestClient(app) as test_client:
        yield test_client


VALID_PAYLOAD = {
    "location": "thane",
    "carpet_area_sqft": 650,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "car_parking": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East",
}


def test_health(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["model_loaded"] is True


def test_predict_happy_path(client: TestClient) -> None:
    response = client.post("/predict", json=VALID_PAYLOAD)
    assert response.status_code == 200
    body = response.json()
    assert "predicted_price" in body
    assert isinstance(body["predicted_price"], float)
    assert body["predicted_price"] > 0


def test_predict_invalid_input_returns_422(client: TestClient) -> None:
    invalid_payload = dict(VALID_PAYLOAD)
    invalid_payload["carpet_area_sqft"] = -50  # must be > 0

    response = client.post("/predict", json=invalid_payload)
    assert response.status_code == 422


def test_predict_unknown_location_falls_back_to_other(client: TestClient) -> None:
    payload = dict(VALID_PAYLOAD)
    payload["location"] = "some-city-that-does-not-exist"

    response = client.post("/predict", json=payload)
    assert response.status_code == 200
