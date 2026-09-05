# VoiceVerSign — Frontend Only

> **Note:** This is the frontend-only build. The backend (FastAPI/Uvicorn) has been removed. All API calls are stubbed so the UI renders gracefully without a server.

## What remains

- `public/` — All frontend assets (HTML, CSS, JS, images, fonts)
- `public/js/api.js` — Stubbed `ApiClient` (resolves with safe defaults instead of hitting `/api/...` endpoints)
- `public/js/app.js` — Theme manager, toast system, helpers
- `public/js/auth.js` — Login/signup/forgot-password UI logic (calls stubbed `ApiClient`)
- `public/js/dashboard-shared.js` — Shared dashboard logic (chat, mic, camera, pipeline stubs)
- `public/js/dashboard-*.js` — Page-specific boot configs (`admin`, `deaf`, `hearing`, `guest`)
- `public/js/admin-charts.js` — Chart.js dashboard charts (falls back to mock data when API is unavailable)
- `css/`, `images/`, `assets/` — Styles, images, and asset documentation

## What was removed

- `server/` — FastAPI backend
- Backend configuration files (`Dockerfile`, `docker-compose.yml`, `requirements.txt`, etc.)
- Database migrations and server-side scripts

## Running locally

Open `public/login.html` or `public/index.html` directly in a browser, or serve the `public/` folder with any static file server:

```bash
# Python
python -m http.server 8000

# Node
npx serve public
```

Then navigate to `http://localhost:8000/login.html`.

## API client stub

`public/js/api.js` exports a global `ApiClient` object with the same method signatures as the real client, but every call resolves with a safe default. A single console.info is emitted on first call to indicate frontend-only mode.

To re-enable the full backend, restore the original `api.js` and deploy the FastAPI server (see archived backend documentation).
