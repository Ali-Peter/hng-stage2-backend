# Country Currency & Exchange API

**Stage 2 Backend Task** – Node.js, Express, MongoDB Atlas

## Features
- `POST /countries/refresh` – pull data, compute GDP, cache, generate image
- `GET /countries` – filter by `region`, `currency`, sort `gdp_desc`
- `GET /countries/:name`
- `DELETE /countries/:name`
- `GET /status`
- `GET /countries/image`

## Setup

1. **Clone repo**
   ```bash
   git clone <your-repo>
   cd country-currency-api
   ```

## Install
```bash
npm install
```

## Create .env

PORT=3000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/countries?retryWrites=true&w=majority

## Run locally
```bash
npm run dev
```

## Endpoints (Base URL = https://your-app.com)

Method,Endpoint,Description
POST,/countries/refresh,Refresh cache
GET,/countries,List (filters)
GET,/countries/Nigeria,Single
DELETE,/countries/Nigeria,Delete
GET,/status,Stats
GET,/countries/image,PNG summary

## Tests (manual)
```bash
curl -X POST https://your-app.com/countries/refresh
curl "https://your-app.com/countries?region=Africa&sort=gdp_desc"
```