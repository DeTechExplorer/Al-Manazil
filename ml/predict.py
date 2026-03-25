from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import pandas as pd
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "manazil_rent_model.pkl")
model = joblib.load(MODEL_PATH)

class PropertyFeatures(BaseModel):
    beds: int
    baths: int
    area_sqft: float
    city: str
    location: str
    property_type: str
    furnishing: str
    latitude: float
    longitude: float

CITY_COORDS = {
    "Dubai":          {"lat": 25.1155, "lng": 55.2434},
    "Abu Dhabi":      {"lat": 24.4420, "lng": 54.5533},
    "Sharjah":        {"lat": 25.1572, "lng": 55.2442},
    "Ajman":          {"lat": 25.3943, "lng": 55.4853},
    "Ras Al Khaimah": {"lat": 25.7284, "lng": 55.8453},
    "Fujairah":       {"lat": 25.3127, "lng": 56.3149},
    "Umm Al Quwain":  {"lat": 25.5136, "lng": 55.5787},
    "Al Ain":         {"lat": 24.2188, "lng": 55.7106},
}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict")
def predict(features: PropertyFeatures):
    furnishing_map = {
        "furnished":     "Furnished",
        "unfurnished":   "Unfurnished",
        "semi-furnished":"Unfurnished",
    }
    furnishing = furnishing_map.get(features.furnishing.lower(), "Unfurnished")

    type_map = {
        "apartment": "Apartment",
        "villa":     "Villa",
        "studio":    "Apartment",
        "townhouse": "Townhouse",
        "penthouse": "Penthouse",
        "duplex":    "Apartment",
    }
    property_type = type_map.get(features.property_type.lower(), "Apartment")

    beds = 0 if features.beds == 0 else features.beds

    df = pd.DataFrame([{
        "Beds":         beds,
        "Baths":        features.baths,
        "Area_in_sqft": features.area_sqft,
        "City":         features.city,
        "Location":     features.location,
        "Type":         property_type,
        "Furnishing":   furnishing,
        "Latitude":     features.latitude,
        "Longitude":    features.longitude,
    }])

    log_pred = model.predict(df)[0]
    predicted = float(np.expm1(log_pred))

    margin = 0.15
    predicted_min = round(predicted * (1 - margin), -3)
    predicted_max = round(predicted * (1 + margin), -3)
    predicted_mid = round(predicted, -3)

    return {
        "predicted_min": int(predicted_min),
        "predicted_max": int(predicted_max),
        "predicted_mid": int(predicted_mid),
        "currency": "AED",
        "period": "year"
    }
