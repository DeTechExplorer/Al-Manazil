"""Rent prediction service.

    uvicorn predict:app --port 8000

POST /predict with the property details and get back a yearly rent range.
The model only uses the area name to find where the property is; if the area
is not in the training data, the map position sent with the request is used
and the answer is marked as lower confidence with a wider range.
"""
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from data_prep import UAE_LAT, UAE_LON
from features import make_features

MODEL_PATH = Path(__file__).parent / "models" / "rent_model_v2.joblib"
bundle = joblib.load(MODEL_PATH)

AREAS = {(r.City.lower(), r.Location.lower()): r for r in bundle["areas"].itertuples()}
CITIES = {c.lower(): c for c in bundle["city_positions"]}

TYPES = {
    "apartment": "Apartment", "studio": "Apartment", "duplex": "Apartment",
    "villa": "Villa", "townhouse": "Townhouse", "penthouse": "Penthouse",
    "hotel apartment": "Hotel Apartment",
}

app = FastAPI(title="Manazil rent estimate")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class PropertyFeatures(BaseModel):
    beds: int = Field(ge=0, le=12)
    baths: int = Field(ge=0, le=12)
    area_sqft: float = Field(ge=150, le=30000)
    city: str
    location: str
    property_type: str
    furnishing: str
    latitude: float | None = None
    longitude: float | None = None


def in_uae(lat, lon):
    return UAE_LAT[0] <= lat <= UAE_LAT[1] and UAE_LON[0] <= lon <= UAE_LON[1]


def estimate(f: PropertyFeatures) -> dict:
    city = CITIES.get(f.city.strip().lower())
    if city is None:
        raise ValueError(f"No rent data for '{f.city}'. Supported: {', '.join(sorted(CITIES.values()))}")
    if f.latitude is not None and f.longitude is not None and not in_uae(f.latitude, f.longitude):
        raise ValueError("The map position is outside the UAE")
    prop_type = TYPES.get(f.property_type.strip().lower())
    if prop_type is None:
        raise ValueError(f"Unknown property type '{f.property_type}'")

    area = AREAS.get((city.lower(), f.location.strip().lower()))
    if area is not None:
        location, lat, lon, listings = area.Location, area.latitude, area.longitude, int(area.listings)
    else:
        # Area not in the data: rely on the map position (or the city centre)
        location, listings = f.location.strip(), 0
        if f.latitude is not None and f.longitude is not None:
            lat, lon = f.latitude, f.longitude
        else:
            pos = bundle["city_positions"][city]
            lat, lon = pos["Latitude"], pos["Longitude"]

    row = pd.DataFrame([{
        "Beds": f.beds, "Baths": max(f.baths, 1), "Area_in_sqft": f.area_sqft,
        "City": city, "Location": location, "Type": prop_type,
        "Furnishing": "Furnished" if f.furnishing.strip().lower() == "furnished" else "Unfurnished",
        "Latitude": lat, "Longitude": lon,
    }])
    mid = float(np.exp(bundle["model"].predict(make_features(row, bundle["categories"]))[0]) * f.area_sqft)

    if listings >= bundle["normal_confidence_min_listings"]:
        confidence, factors = "normal", bundle["range_factors"]["normal"]
    elif listings > 0:
        confidence, factors = "lower", bundle["range_factors"]["lower"]
    else:
        confidence, factors = "lower", bundle["range_factors"]["unseen"]

    return {
        "predicted_min": int(round(mid * factors[0], -3)),
        "predicted_max": int(round(mid * factors[1], -3)),
        "predicted_mid": int(round(mid, -3)),
        "currency": "AED",
        "period": "year",
        "confidence": confidence,
        "area_listings": listings,
        "model_version": bundle["version"],
    }


@app.get("/health")
def health():
    return {"status": "ok", "model_version": bundle["version"], "trained": bundle["trained"]}


@app.post("/predict")
def predict(features: PropertyFeatures):
    try:
        return estimate(features)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
