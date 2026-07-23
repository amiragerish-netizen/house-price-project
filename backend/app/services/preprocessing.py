import pandas as pd

from app.schemas.prediction import PredictionRequest

# Column order must match numeric_features + categorical_features
# used when training the pipeline in 3_training.ipynb
NUMERIC_COLUMNS = ["carpet_area_sqft", "floor_num", "bathroom", "balcony", "car_parking"]
CATEGORICAL_COLUMNS = ["location_grouped", "Furnishing", "Transaction", "Ownership", "facing"]


def request_to_dataframe(request: PredictionRequest, allowed_locations: set[str]) -> pd.DataFrame:
    """
    Build a single-row DataFrame with exactly the column names the pipeline
    was trained on. Unknown locations are mapped to "other", exactly like
    the grouping step in 1_cleaning.ipynb.
    """
    location_grouped = request.location.strip().lower()
    if location_grouped not in allowed_locations:
        location_grouped = "other"

    row = {
        "carpet_area_sqft": request.carpet_area_sqft,
        "floor_num": request.floor_num,
        "bathroom": request.bathroom,
        "balcony": request.balcony,
        "car_parking": request.car_parking,
        "location_grouped": location_grouped,
        "Furnishing": request.furnishing,
        "Transaction": request.transaction,
        "Ownership": request.ownership,
        "facing": request.facing,
    }

    return pd.DataFrame([row], columns=NUMERIC_COLUMNS + CATEGORICAL_COLUMNS)
