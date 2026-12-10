# Al-Manazil

A rental platform for the UAE that connects landlords and tenants, with a built-in rent estimate from a machine-learning model.

Built as a final-year capstone project for the BSc in Computer Science and Artificial Intelligence at the University of Birmingham Dubai (2025–2026).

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
                                   └──►  Rent model service (FastAPI + scikit-learn)
```

Authentication uses JWT with separate tenant and landlord roles. Passwords are hashed with bcrypt.

| Layer | Technologies |
|---|---|
| Frontend | React 19, React Router, Axios, Vite |
| Backend | Node.js, Express, JWT, bcrypt, Nodemailer, Cloudinary |
| Database | PostgreSQL 16 (Docker) |
| Machine learning | Python, scikit-learn, pandas, FastAPI |

## Rent prediction model

Training notebook: [`ml/notebooks/RentalPricePrediction.ipynb`](ml/notebooks/RentalPricePrediction.ipynb) (Google Colab).

- **Data:** [Dubai Real Estate Goldmine – UAE Rental Market Data](https://www.kaggle.com/datasets/azharsaleem/real-estate-goldmine-dubai-uae-rental-market) on Kaggle, listings collected from Bayut in early 2024. After cleaning, the model uses 23,214 listings from Abu Dhabi and Ajman.
- **Features:** bedrooms, bathrooms, area, city, location, property type, furnishing, latitude and longitude. The target is yearly rent, log-transformed for training.
- **Model:** a scikit-learn pipeline (scaling and one-hot encoding) with a Random Forest, tuned with `RandomizedSearchCV` (20 candidates, 3-fold cross-validation). Linear Regression is the baseline.

Results on a 20% hold-out test set:

| Metric | Linear Regression | Random Forest |
|---|---|---|
| MAE | AED 24,094 | AED 16,231 |
| RMSE | AED 50,614 | AED 40,434 |
| R² | 0.695 | 0.805 |
| MAPE | – | 13.0% |

The service returns a range of ±15% around the estimate, rounded to the nearest AED 1,000.

**Limitations:** the model was trained on Abu Dhabi and Ajman listings only, so estimates for other emirates are less reliable. It learns from asking rents in listings, not signed contracts.

## Running locally

Requirements: Node.js 18+, Docker and Python 3.

**1. Database**

```bash
cp .env.example .env      # set POSTGRES_PASSWORD
docker compose up -d      # the first start creates the tables from db/schema/init.sql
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

Download `manazil_rent_model.pkl` from this repository's Releases page into `ml/`, then:

```bash
cd ml
pip install -r requirements.txt
uvicorn predict:app --port 8000
```

**4. Client**

```bash
cd manazil-client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Project structure

```
manazil-client/      React front end (tenant and landlord portals)
server/              Express API: routes, controllers, auth middleware, email and image helpers
db/schema/           PostgreSQL schema (init.sql)
ml/                  FastAPI rent-prediction service and training notebook
docker-compose.yml   Local PostgreSQL
```

## Author

Aysha Gadim · [ayshagadim.dev](https://ayshagadim.dev) · [LinkedIn](https://www.linkedin.com/in/aysha-gadim)
