from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    """
    Input features for a single house price prediction.
    Field names mirror the columns produced by 1_cleaning.ipynb.
    """

    location: str = Field(..., min_length=1, description="City/area name, e.g. 'mumbai'")
    carpet_area_sqft: float = Field(..., gt=0, description="Carpet area in square feet")
    floor_num: int = Field(..., ge=-1, description="Floor number (-1 = basement, 0 = ground)")
    bathroom: int = Field(..., ge=0, description="Number of bathrooms")
    balcony: int = Field(..., ge=0, description="Number of balconies")
    car_parking: int = Field(..., ge=0, description="Number of parking spots")
    furnishing: str = Field(..., description="'Furnished' | 'Semi-Furnished' | 'Unfurnished'")
    transaction: str = Field(..., description="'New Property' | 'Resale'")
    ownership: str = Field(..., description="Ownership type, e.g. 'Freehold'")
    facing: str = Field(..., description="Direction the property faces, e.g. 'East'")

    model_config = {
        "json_schema_extra": {
            "example": {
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
        }
    }


class PredictionResponse(BaseModel):
    predicted_price: float
    currency: str = "INR"


class HealthResponse(BaseModel):
    status: str = "ok"
    model_loaded: bool
