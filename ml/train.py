"""Train the rent model.

    python train.py data/dubai_properties.csv

Cleans the listings, holds out 20% as a test set, measures the model with
cross-validation (including areas it has never seen), tests it once on the
held-out 20%, then refits on all listings and saves models/rent_model_v2.joblib
and metrics.json.
"""
import json
import sys
from datetime import date
from pathlib import Path

import joblib
import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.model_selection import GroupKFold, KFold, train_test_split

from data_prep import UAE_LAT, UAE_LON, clean_listings
from features import CATEGORICAL, area_key, make_features

SEED = 42
ROUNDS = 1500
PARAMS = dict(
    objective="huber", alpha=0.3,          # huber: less pulled by odd asking prices
    learning_rate=0.03, num_leaves=127, min_data_in_leaf=10,
    feature_fraction=0.8, bagging_fraction=0.8, bagging_freq=1, lambda_l2=1.0,
    cat_smooth=10, min_data_per_group=20, max_cat_to_onehot=8,
    verbose=-1, seed=SEED, num_threads=2,
)
NORMAL_CONFIDENCE_MIN_LISTINGS = 30        # areas with fewer listings are marked "lower"
RANGE = (0.10, 0.90)                       # price range should hold the real rent ~80% of the time

HERE = Path(__file__).parent


def target(df):
    """The model learns rent per sqft (log), which is smoother than total rent."""
    return np.log(df["Rent"].values / df["Area_in_sqft"].values)


def fit(df):
    X = make_features(df)
    model = lgb.train(PARAMS, lgb.Dataset(X, target(df), categorical_feature=CATEGORICAL), num_boost_round=ROUNDS)
    return model, {c: X[c].cat.categories for c in CATEGORICAL}


def predict_rent(model, categories, df):
    return np.exp(model.predict(make_features(df, categories))) * df["Area_in_sqft"].values


def scores(y_true, y_pred):
    err = np.abs(y_pred - y_true)
    pct = err / y_true
    return {
        "listings": int(len(y_true)),
        "median_error_pct": round(float(np.median(pct) * 100), 1),
        "mean_error_pct": round(float(pct.mean() * 100), 1),
        "mae_aed": int(round(err.mean())),
        "within_10_pct": round(float((pct <= 0.10).mean() * 100), 1),
        "within_20_pct": round(float((pct <= 0.20).mean() * 100), 1),
        "r2": round(float(1 - np.sum((y_true - y_pred) ** 2) / np.sum((y_true - y_true.mean()) ** 2)), 3),
    }


def out_of_fold(df, splitter, groups=None):
    preds = np.zeros(len(df))
    for fit_idx, val_idx in splitter.split(df, groups=groups):
        model, cats = fit(df.iloc[fit_idx])
        preds[val_idx] = predict_rent(model, cats, df.iloc[val_idx])
    return preds


def area_counts(df):
    return area_key(df["City"], df["Location"]).value_counts()


def confidence(df, counts):
    n = area_key(df["City"], df["Location"]).map(counts).fillna(0).values
    return np.where(n >= NORMAL_CONFIDENCE_MIN_LISTINGS, "normal", np.where(n > 0, "lower", "unseen"))


def range_factors(y_true, y_pred):
    """How far real rents fall from the prediction, as multipliers (10th and 90th percentile)."""
    log_err = np.log(y_true / y_pred)
    lo, hi = np.quantile(log_err, RANGE)
    return float(np.exp(lo)), float(np.exp(hi))


def coverage(y_true, y_pred, conf, factors):
    lo = np.array([factors[c][0] for c in conf]) * y_pred
    hi = np.array([factors[c][1] for c in conf]) * y_pred
    return round(float(((y_true >= lo) & (y_true <= hi)).mean() * 100), 1)


def main(csv_path):
    print("Cleaning listings")
    raw = pd.read_csv(csv_path)
    df = clean_listings(raw)
    train, test = train_test_split(df, test_size=0.2, random_state=SEED, stratify=df["City"])
    train, test = train.reset_index(drop=True), test.reset_index(drop=True)
    y_train, y_test = train["Rent"].values, test["Rent"].values
    print(f"Train {len(train):,} / test {len(test):,} (test is only used once, at the end)")

    print("Cross-validation on known areas")
    oof = out_of_fold(train, KFold(5, shuffle=True, random_state=SEED))
    print("Cross-validation on unseen areas (whole areas held out)")
    groups = area_key(train["City"], train["Location"]).values
    oof_unseen = out_of_fold(train, GroupKFold(5), groups=groups)

    # Price ranges from the model's own out-of-fold errors
    conf_train = confidence(train, area_counts(train))
    factors = {
        "normal": range_factors(y_train[conf_train == "normal"], oof[conf_train == "normal"]),
        "lower": range_factors(y_train[conf_train != "normal"], oof[conf_train != "normal"]),
        "unseen": range_factors(y_train, oof_unseen),
    }

    print("Final test on the held-out 20%")
    model, cats = fit(train)
    pred_test = predict_rent(model, cats, test)
    conf_test = confidence(test, area_counts(train))
    by_city = {c: scores(y_test[test["City"] == c], pred_test[test["City"] == c]) for c in sorted(test["City"].unique())}
    by_type = {t: scores(y_test[test["Type"] == t], pred_test[test["Type"] == t]) for t in sorted(test["Type"].unique())}

    metrics = {
        "model": "LightGBM (huber loss) on log rent per sqft",
        "trained": str(date.today()),
        "data": {
            "source": "Kaggle: Real Estate Goldmine - Dubai UAE Rental Market (Bayut listings)",
            "posted": f"{df['Posted_date'].min()} to {df['Posted_date'].max()}",
            "listings_after_cleaning": int(len(df)),
            "by_city": df["City"].value_counts().to_dict(),
        },
        "cross_validation_known_areas": scores(y_train, oof),
        "cross_validation_unseen_areas": scores(y_train, oof_unseen),
        "test": scores(y_test, pred_test),
        "test_by_city": by_city,
        "test_by_type": by_type,
        "price_range": {
            "target_coverage_pct": int((RANGE[1] - RANGE[0]) * 100),
            "test_coverage_pct": coverage(y_test, pred_test, conf_test, factors),
            "test_coverage_by_confidence_pct": {
                c: coverage(y_test[conf_test == c], pred_test[conf_test == c], conf_test[conf_test == c], factors)
                for c in ("normal", "lower") if (conf_test == c).any()
            },
            "factors": {k: [round(v[0], 3), round(v[1], 3)] for k, v in factors.items()},
        },
    }

    print("Refitting on all listings for the shipped model")
    final_model, final_cats = fit(df)
    # Area positions exactly as the model saw them in training; areas that lost
    # all their listings in cleaning still get a position from the raw data
    areas = (df.groupby(["City", "Location"])
               .agg(latitude=("Latitude", "median"), longitude=("Longitude", "median"), listings=("Rent", "size"))
               .reset_index())
    pinned = raw[raw["Latitude"].between(*UAE_LAT) & raw["Longitude"].between(*UAE_LON)]
    extra = (pinned.groupby(["City", "Location"])
                   .agg(latitude=("Latitude", "median"), longitude=("Longitude", "median"))
                   .reset_index().assign(listings=0))
    extra = extra.merge(areas[["City", "Location"]], how="left", indicator=True).query("_merge == 'left_only'").drop(columns="_merge")
    areas = pd.concat([areas, extra], ignore_index=True)
    bundle = {
        "model": final_model,
        "categories": final_cats,
        "areas": areas,
        "city_positions": df.groupby("City")[["Latitude", "Longitude"]].median().to_dict("index"),
        "range_factors": factors,
        "normal_confidence_min_listings": NORMAL_CONFIDENCE_MIN_LISTINGS,
        "version": "2.0",
        "trained": metrics["trained"],
    }
    (HERE / "models").mkdir(exist_ok=True)
    joblib.dump(bundle, HERE / "models" / "rent_model_v2.joblib", compress=3)
    (HERE / "metrics.json").write_text(json.dumps(metrics, indent=2))

    t = metrics["test"]
    print(f"\nTest: median error {t['median_error_pct']}%, R2 {t['r2']}, MAE AED {t['mae_aed']:,}")
    print(f"Unseen areas (CV): median error {metrics['cross_validation_unseen_areas']['median_error_pct']}%")
    print(f"Price range coverage on test: {metrics['price_range']['test_coverage_pct']}% (target 80%)")
    return metrics


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else HERE / "data" / "dubai_properties.csv")
