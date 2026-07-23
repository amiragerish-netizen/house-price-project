# House Price Estimator

An end-to-end machine learning web app that predicts Indian residential property
prices. Raw, messy listing data is cleaned in a set of Jupyter notebooks, a
scikit-learn pipeline is trained and exported, a FastAPI backend serves it, and a
React + TypeScript frontend lets a user enter property details and see an
instant price estimate.

## Overview

| Stage | What happens |
|---|---|
| 1. Data cleaning | Parse messy price/area/floor text fields, handle missing values, group high-cardinality locations, remove outliers |
| 2. EDA | 5 plots exploring price distribution, area, location, furnishing, bathrooms |
| 3. Modeling | Train Linear Regression & Random Forest (raw price and `log1p(price)`), compare, export the winner |
| 4. Backend | FastAPI serves the exported pipeline behind `/predict`, `/health`, `/locations` |
| 5. Frontend | React form → live validation → calls the API → shows the estimate |

## Architecture

```
┌─────────────────────┐        ┌──────────────────────┐        ┌────────────────────┐
│   notebooks/         │        │      backend/         │        │     frontend/       │
│                       │  .pkl  │                        │  HTTP  │                      │
│  1_cleaning.ipynb     │──────▶ │  FastAPI               │◀──────▶│  React + TypeScript  │
│  2_eda.ipynb          │  json  │  ├─ /health             │  JSON  │  ├─ Property form     │
│  3_training.ipynb     │──────▶ │  ├─ /locations          │        │  ├─ Live validation   │
│                       │        │  └─ /predict            │        │  └─ Result page       │
└─────────────────────┘        └──────────────────────┘        └────────────────────┘
       Kaggle CSV                 scikit-learn Pipeline               localhost:5173
                                  (imputation + scaling +
                                   one-hot encoding + model)
```

## Tech stack

- **Data / ML:** Python, pandas, scikit-learn, matplotlib, seaborn, joblib
- **Backend:** FastAPI, Pydantic, Uvicorn, pytest
- **Frontend:** React 19, TypeScript, Vite, react-router-dom
- **Model:** `RandomForestRegressor` inside a scikit-learn `Pipeline` (imputation → scaling/one-hot encoding → regressor), exported with `joblib`

## Project structure

```
house-price-project/
├── notebooks/
│   ├── 1_cleaning.ipynb       # Load, inspect, clean → house_prices_clean.csv
│   ├── 2_eda.ipynb            # 5 exploratory plots
│   ├── 3_training.ipynb       # Pipeline, training, evaluation, export
│   └── data/                  # Put house_prices.csv here (not committed)
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app, CORS, startup model loading
│   │   ├── api/routes/prediction.py   # /health, /locations, /predict
│   │   ├── core/config.py             # Settings from .env
│   │   ├── schemas/prediction.py      # Request/response models
│   │   └── services/                  # preprocessing.py, inference.py
│   ├── models/                        # house_price.pkl, locations.json, model_metadata.json
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   └── src/
│       ├── api/predictionClient.ts
│       ├── hooks/usePredictionForm.ts
│       ├── components/                # PredictionForm, LedgerSummary, ValuationStamp
│       ├── pages/                     # HomePage, ResultPage, NotFoundPage
│       └── styles/theme.css
└── README.md
```

## Dataset

**House Price** by Juhi Bhojani — Kaggle:
https://www.kaggle.com/datasets/juhibhojani/house-price

~187,000 Indian property listings with messy text columns (`Amount(in rupees)`,
`Carpet Area`, `Floor`, etc.) — cleaning this data is the main learning objective
of the notebooks.

**Download it:**

```bash
# Option A — manually: download from the Kaggle page above, unzip, and place
# house_prices.csv in notebooks/data/

# Option B — Kaggle CLI
pip install kaggle
# Get an API token: Kaggle → Settings → API → "Create New Token"
# Place kaggle.json in ~/.kaggle/ (or C:\Users\<you>\.kaggle\ on Windows)
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

## Running the notebooks

```bash
cd notebooks
python -m venv .venv && source .venv/bin/activate   # .venv\Scripts\activate on Windows
pip install jupyter pandas numpy scikit-learn matplotlib seaborn joblib
jupyter notebook
```

Run **in order**: `1_cleaning.ipynb` → `2_eda.ipynb` → `3_training.ipynb`
(each reads a file the previous one produces). The training notebook takes
10–20 minutes on the full dataset because of `RandomForestRegressor(n_estimators=200)`.

It produces three files in `notebooks/`:

```
house_price.pkl        # the trained pipeline
locations.json         # allowed locations for the frontend dropdown
model_metadata.json    # uses_log1p flag + feature lists, read by the backend
```

Copy all three into `backend/models/`.

> ⚠️ **Demo model included:** `backend/models/` currently ships with a pipeline
> trained on a **15,000-row sample** (for quick end-to-end testing only). Replace
> these three files with the ones from your own full run of `3_training.ipynb`
> before submitting the project.

## Running the backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
# Swagger UI: http://localhost:8000/docs
```

### Environment variables (`backend/.env`)

| Variable | Default | Description |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated list of allowed frontend origins |
| `MODEL_PATH` | `models/house_price.pkl` | Path to the trained pipeline |
| `LOCATIONS_PATH` | `models/locations.json` | Path to the allowed-locations list |
| `METADATA_PATH` | `models/model_metadata.json` | Path to the model metadata (log1p flag, features) |

### API reference

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Returns `{"status": "ok", "model_loaded": true}` |
| GET | `/locations` | Returns the list of locations the model was trained on |
| POST | `/predict` | Returns `{"predicted_price": <float>, "currency": "INR"}` |

**Example:**

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "location": "thane",
    "carpet_area_sqft": 650,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "car_parking": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East"
  }'
```

```json
{"predicted_price": 10141666.67, "currency": "INR"}
```

Run the tests:

```bash
cd backend
pytest tests/ -v
```

## Running the frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
# http://localhost:5173
```

### Environment variables (`frontend/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of the FastAPI backend |

## Model metrics

Metrics below are from the **demo model** (15,000-row sample, `RandomForestRegressor(n_estimators=60)`,
for quick testing). Replace this table with the results printed by your own full
run of `3_training.ipynb`.

| Model | MAE (₹) | RMSE (₹) | R² |
|---|---|---|---|
| Linear Regression (raw) | 4,830,261 | 10,314,172 | 0.549 |
| Linear Regression (log1p) | 4,545,077 | 27,342,088 | −2.168 |
| **Random Forest (raw)** ⭐ | **1,601,752** | **8,772,060** | **0.674** |
| Random Forest (log1p) | 1,618,020 | 9,677,094 | 0.603 |

5-fold cross-validation (winning model): **mean R² = 0.841** (± 0.051)

`scikit-learn` version used: **1.8.0** — pinned in `backend/requirements.txt`.

> **Note:** Linear Regression combined with `log1p` produced a very negative R²
> here. This happens because a linear model can predict a large log-value for
> an edge case, and `expm1()` of that explodes exponentially. Random Forest
> doesn't suffer from this since it only predicts within the range of values
> it saw during training — worth mentioning in your own write-up.

## Screenshots

### Home Page

![Prediction Form](screenshots/frontend-form.png)

### Prediction Result

![Prediction Result](screenshots/prediction-result.png)

### Backend Running

![Backend](screenshots/backend-running.png)

### Frontend Running

![Frontend](screenshots/frontend-running.png)

## Verifying like a stranger

Before submitting, clone your own repo into a fresh folder and follow only this
README, start to finish. If any step fails, fix the README rather than relying
on memory of what you meant to do.
