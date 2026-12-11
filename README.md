# URL Shortener

A URL shortening service with click analytics, built with Node.js, Python, and SQLite.

## How it's built
- **frontend/**: HTML, CSS, and JavaScript. `index.html` shortens links, and `dashboard.html` shows analytics.
- **backend/api/**: Node.js + Express (port 3000). Creates short links, redirects, logs clicks, and has an admin route.
- **backend/analytics/**: Python + Flask (port 5001). Reports totals, the top 10 links, and clicks per day.
- **backend/db/schema.sql**: the SQLite tables (`urls`, `clicks`) that both services share.

## Setup
```bash
# API
cd backend/api
npm install
cp .env.example .env   # then set ADMIN_API_KEY and IP_HASH_SALT

# Analytics
cd ../analytics
python3 -m venv venv
venv/bin/pip install -r requirements.txt
```

## Run (two terminals)
```bash
cd backend/api && node src/server.js
cd backend/analytics && venv/bin/python src/app.py
```
Then open `frontend/index.html` in a browser.

## Test
```bash
cd backend/api && node tests/api.test.js          # API must be running
cd backend/analytics && venv/bin/python -m pytest
```

## API
| Method | Route | What it does |
|---|---|---|
| POST | `/shorten` | Body: `{ "url": "...", "expiresInDays": 7 }`. Returns the short link (201) |
| GET | `/:code` | Redirects to the original URL (302), 404 if unknown, 410 if expired |
| GET | `/admin/urls` | Lists all links with click counts. Needs the `x-api-key` header |
| GET | `/health` | Health check |
| GET | `:5001/analytics/summary` | Total links, total clicks, clicks in the last 24h |
| GET | `:5001/analytics/top` | Top 10 links by clicks |
| GET | `:5001/analytics/<code>` | Clicks per day for one link |
