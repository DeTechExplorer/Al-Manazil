"""Model inputs, shared by train.py and predict.py so training and the live
service always build them the same way."""
import numpy as np
import pandas as pd

FEATURES = ["Beds", "Baths", "log_area", "Latitude", "Longitude", "km_to_centre",
            "City", "Location", "Type", "Furnishing"]
CATEGORICAL = ["City", "Location", "Type", "Furnishing"]

# Main business district of each city, used for "distance to centre"
CITY_CENTRES = {
    "Dubai": (25.1972, 55.2744),           # Downtown Dubai
    "Abu Dhabi": (24.4890, 54.3560),       # Corniche
    "Al Ain": (24.2192, 55.7461),
    "Sharjah": (25.3463, 55.4209),
    "Ajman": (25.4052, 55.5136),
    "Ras Al Khaimah": (25.7895, 55.9432),
    "Fujairah": (25.1288, 56.3265),
    "Umm Al Quwain": (25.5647, 55.5552),
}


def haversine_km(lat1, lon1, lat2, lon2):
    lat1, lon1, lat2, lon2 = map(np.radians, (lat1, lon1, lat2, lon2))
    a = np.sin((lat2 - lat1) / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin((lon2 - lon1) / 2) ** 2
    return 2 * 6371.0 * np.arcsin(np.sqrt(a))


def area_key(city, location):
    """Area names repeat across emirates (e.g. Al Rawda), so areas are keyed by city too."""
    return city + " | " + location


def make_features(df: pd.DataFrame, categories: dict | None = None) -> pd.DataFrame:
    centre = np.array([CITY_CENTRES[c] for c in df["City"]])
    X = pd.DataFrame({
        "Beds": df["Beds"].values,
        "Baths": df["Baths"].values,
        "log_area": np.log(df["Area_in_sqft"].values),
        "Latitude": df["Latitude"].values,
        "Longitude": df["Longitude"].values,
        "km_to_centre": haversine_km(df["Latitude"].values, df["Longitude"].values, centre[:, 0], centre[:, 1]),
        "City": df["City"].values,
        "Location": area_key(df["City"], df["Location"]).values,
        "Type": df["Type"].values,
        "Furnishing": df["Furnishing"].values,
    }, index=df.index)
    for c in CATEGORICAL:
        X[c] = pd.Categorical(X[c], categories=None if categories is None else categories[c])
    return X
