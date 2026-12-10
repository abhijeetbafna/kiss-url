# CatURL

CatURL is a React and Express application for creating and managing short links.

## Run locally

```bash
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5188`. The API listens on `http://localhost:5189`. Set a strong `JWT_SECRET` before using account authentication outside local development.

## Data and accounts

Without signing in, links are saved in the current browser's local storage and are not available on other devices. Account registration and sign-in require the API. The API currently persists data to `server/data/kissurl.db.json`; this is a JSON file, not a database server. Back up that file and use suitable persistent storage before deployment.

Analytics show recorded click counts and available referrer/device data. Hourly activity and UTM attribution are not collected. Custom domains require `CUSTOM_DOMAIN_TARGET` and `VITE_CUSTOM_DOMAIN_TARGET`; DNS and SSL verification are not implemented.

## Checks

```bash
npm test
npm run lint
npm run build
```
