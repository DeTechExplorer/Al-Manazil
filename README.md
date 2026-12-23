# Al-Manazil

A rental platform for the UAE that connects landlords and tenants, with a built-in rent estimate from a machine-learning model.

Built as a final-year capstone project for the BSc in Computer Science and Artificial Intelligence at the University of Birmingham Dubai (2025–2026).

**Demo:** a 3-minute walkthrough where a landlord lists an Abu Dhabi apartment and a tenant books a viewing, applies and signs the lease, on the [project page](https://www.ayshagadim.dev/work/manazil).

[![Al-Manazil home page](docs/screenshot.jpg)](https://www.ayshagadim.dev/work/manazil)

## Features

**Tenants**
- Browse and search rental listings, and save favourites
- Apply for properties and track applications and viewings
- View and sign leases, and see payment history
- Raise complaints with their landlord
- Message landlords
- Verify their email with a one-time code at sign-up

**Landlords**
- List and manage properties, with photo uploads
- Get an estimated yearly rent for a new listing from the ML model
- Review applicants and viewing requests
- Manage leases, payments and complaints
- Message tenants

## Architecture

```
React client (Vite)  ──►  Express REST API (Node.js)  ──►  PostgreSQL
                                   │
                                   └──►  Rent model service (FastAPI + LightGBM)
```

Authentication uses JWT with separate tenant and landlord roles. Passwords are hashed with bcrypt.

| Layer | Technologies |
|---|---|
| Frontend | React 19, React Router, Axios, Vite |
| Backend | Node.js, Express, JWT, bcrypt, Nodemailer, Cloudinary |
| Database | PostgreSQL 16 (Docker) |
| Machine learning | Python, LightGBM, scikit-learn, pandas, FastAPI |

## Rent prediction model

Version 2 covers all seven emirates. Code: [`ml/train.py`](ml/train.py) (training), [`ml/predict.py`](ml/predict.py) (service), [`ml/check_model.py`](ml/check_model.py) (sense checks). Results: [`ml/metrics.json`](ml/metrics.json).

**Data.** [Real Estate Goldmine – Dubai UAE Rental Market](https://www.kaggle.com/datasets/azharsaleem/real-estate-goldmine-dubai-uae-rental-market) on Kaggle: 73,742 Bayut rental listings across the UAE. Cleaning keeps 61,616:

- listings posted from October 2023 to April 2024, so prices come from one market snapshot
- single homes only (no whole buildings, floors or plots)
- repeat listings of the same home removed, so the same unit can't appear in both training and test data
- impossible sizes or prices removed, plus 54 listings priced more than 4× away from the norm for their area (typos and sale prices)
- map pins outside the UAE corrected using the area's typical position

**Model.** LightGBM predicting log rent per sqft from bedrooms, bathrooms, size, emirate, area, property type, furnishing, map position and distance to the city centre. Huber loss keeps odd asking prices from pulling the model around. `Rent_per_sqft` and `Rent_category` in the dataset are calculated from the rent, so they are not used as inputs (that would leak the answer).

**How it was chosen.** Five-fold cross-validation on the training data, scored on typical (median) error:

| Approach | Known areas | Areas never seen in training |
|---|---|---|
| Area median rent per sqft × size (baseline) | 15.3% | 28.3% |
| Linear regression | 13.9% | – |
| Random Forest, one-hot encoding (v1 approach) | 9.7% | 20.1% |
| Gradient boosting + neighbourhood-rent features | 11.1% | 23.4% |
| **LightGBM (chosen)** | **9.7%** | 23.9% |

LightGBM matched the best accuracy on known areas with a 7 MB model, versus 93 MB for the v1 Random Forest trained on a third of the data, and it was quick to retrain. Features built from nearby listings' rents were tested and dropped: they made unseen areas worse, because the model learned to trust them too much.

**Results on the 20% test set** (12,324 listings, used once at the end):

| Metric | Result |
|---|---|
| Median error | 9.5% |
| Mean error (MAPE) | 13.4% |
| Within 10% / 20% of the real rent | 52% / 79% |
| MAE | AED 23,262 |
| R² | 0.825 |

By emirate, the median error is 9.1% in Dubai, 9.7% in Abu Dhabi, 9.8% in Ajman, 9.9% in Al Ain, 10.2% in Sharjah and 11.3% in Ras Al Khaimah. Fujairah and Umm Al Quwain have very few listings (17 and 47), so their estimates are rough.

**Price range and confidence.** The range comes from the model's own cross-validation errors, set so that it contains the real rent 80% of the time. On the test set it did so 80.3% of the time. Areas with fewer than 30 listings are marked lower confidence and get a wider range. Areas the model has never seen use the map position, are marked lower confidence and get a wider range again.

**Limitations.** These are asking rents from late 2023 to early 2024, not signed contracts, and rents have risen since, so estimates are likely to be on the low side today. Unseen areas have a typical error of about 24%.

**Retraining.** Download the dataset into `ml/data/`, then:

```bash
cd ml
python train.py data/dubai_properties.csv   # about 2 minutes, writes models/rent_model_v2.joblib and metrics.json
python check_model.py                       # sense checks, fails if any check fails
```

Version 1 (Abu Dhabi only, Random Forest) is in [`ml/notebooks/RentalPricePrediction.ipynb`](ml/notebooks/RentalPricePrediction.ipynb) and the v1.0 release.

## Running locally

Requirements: Node.js 20+, Docker and Python 3.

**1. Database**

```bash
cp .env.example .env      # set POSTGRES_PASSWORD
docker compose up -d      # the first start creates the tables from db/schema/init.sql
```

If your database was created before a change to the schema, apply the files in `db/migrations/` in order:

```bash
docker exec -i manazil_postgres psql -U manazil_user -d manazil_db < db/migrations/001_add_property_address.sql
docker exec -i manazil_postgres psql -U manazil_user -d manazil_db < db/migrations/002_add_lease_terms.sql
docker exec -i manazil_postgres psql -U manazil_user -d manazil_db < db/migrations/003_lowercase_emails.sql
docker exec -i manazil_postgres psql -U manazil_user -d manazil_db < db/migrations/004_password_reset.sql
docker exec -i manazil_postgres psql -U manazil_user -d manazil_db < db/migrations/005_hash_codes.sql
```

**2. API**

```bash
cd server
cp .env.example .env      # DB_PASSWORD must match POSTGRES_PASSWORD
npm install
npm run dev               # http://localhost:5002/api/health
```

Email and image uploads are optional for local testing. With no email settings, sign-up codes are printed in this terminal. Property photos need a free Cloudinary account (`CLOUDINARY_*` in `server/.env`); everything else works without it.

**3. Rent model service**

Download `rent_model_v2.joblib` from the v2.0 release into `ml/models/` (or train it, see above), then:

```bash
cd ml
pip install -r requirements.txt   # on macOS, run `brew install libomp` first (LightGBM needs it)
python -m uvicorn predict:app --host 127.0.0.1 --port 8000
```

**4. Client**

```bash
cd manazil-client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Security

Passwords are hashed with bcrypt, sign-up and reset codes are stored as HMAC hashes, logins and codes are rate limited, and both tenants and landlords verify their email. The API and the website send security headers, and every query is parameterised. [SECURITY.md](SECURITY.md) lists each protection and where it lives in the code.

With the API running, `npm run test:security` in `server/` checks them. CI runs the same tests, `npm audit` and the website build on every pull request.

## Project structure

```
manazil-client/      React front end (tenant and landlord portals)
server/              Express API: routes, controllers, auth middleware, email and image helpers
db/schema/           PostgreSQL schema (init.sql)
db/migrations/       Schema changes for existing databases
ml/                  Rent model: training, sense checks and FastAPI prediction service
docker-compose.yml   Local PostgreSQL
```

## Author

Aysha Gadim · [ayshagadim.dev](https://ayshagadim.dev) · [LinkedIn](https://www.linkedin.com/in/aysha-gadim)
