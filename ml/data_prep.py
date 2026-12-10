"""Cleaning rules for the Bayut rental listings (Kaggle: Real Estate Goldmine)."""
import numpy as np
import pandas as pd

HOME_TYPES = ["Apartment", "Villa", "Townhouse", "Penthouse", "Hotel Apartment"]
SNAPSHOT_START = "2023-10-01"

# Rough box around the UAE; anything outside is a bad pin
UAE_LAT = (22.5, 26.5)
UAE_LON = (51.0, 56.5)


def clean_listings(raw: pd.DataFrame, verbose: bool = True) -> pd.DataFrame:
    df = raw.copy()
    steps = [("loaded", len(df))]

    df = df[pd.to_datetime(df["Posted_date"]) >= SNAPSHOT_START]
    steps.append((f"posted since {SNAPSHOT_START}", len(df)))

    df = df[df["Type"].isin(HOME_TYPES)]
    steps.append(("single homes only", len(df)))

    df = df[df["Rent"] > 0]
    steps.append(("rent above zero", len(df)))

    key = ["Address", "Rent", "Beds", "Baths", "Type", "Area_in_sqft", "Furnishing"]
    df = df.sort_values("Posted_date", ascending=False).drop_duplicates(subset=key)
    steps.append(("repeat listings removed", len(df)))

    df = df[df["Area_in_sqft"].between(150, 30000)]
    steps.append(("size 150-30,000 sqft", len(df)))

    rent_per_sqft = df["Rent"] / df["Area_in_sqft"]
    df = df[rent_per_sqft.between(10, 600)]
    steps.append(("rent per sqft AED 10-600", len(df)))

    # Listings priced more than 4x above or below the norm for the same kind of
    # home in the same area are almost always typos or sale prices
    kind = np.where(df["Type"].isin(["Villa", "Townhouse"]), "house", "flat")
    rent_per_sqft = df["Rent"] / df["Area_in_sqft"]
    group = rent_per_sqft.groupby([df["City"], df["Location"], kind])
    ratio = rent_per_sqft / group.transform("median")
    far_off = ((ratio > 4) | (ratio < 0.25)) & (group.transform("size") >= 10)
    df = df[~far_off]
    steps.append(("far from area norm removed", len(df)))

    # Pins outside the UAE become missing, then every missing pin is filled
    # with the typical position of its area (or its city as a last resort)
    bad_pin = ~(df["Latitude"].between(*UAE_LAT) & df["Longitude"].between(*UAE_LON))
    df.loc[bad_pin, ["Latitude", "Longitude"]] = np.nan
    for cols in (["City", "Location"], ["City"]):
        for c in ("Latitude", "Longitude"):
            df[c] = df[c].fillna(df.groupby(cols)[c].transform("median"))
    df = df.dropna(subset=["Latitude", "Longitude"])
    steps.append(("coordinates fixed", len(df)))

    df = df.reset_index(drop=True)
    if verbose:
        for name, n in steps:
            print(f"  {name:28s} {n:>7,}")
    return df
