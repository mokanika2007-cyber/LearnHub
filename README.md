# LearnHub — Single-service Render deployment

The React/Vite frontend and Express/MongoDB API are served by one Render Web Service.

## Render settings

- **Root Directory:** leave blank (repository root)
- **Build Command:**
  `cd frontend && npm ci && npm run build && cd ../backend && npm ci`
- **Start Command:**
  `cd backend && npm start`

## Render environment variables

Set these in the Render service's Environment tab:

- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_ACCESS_SECRET` — long random secret
- `JWT_REFRESH_SECRET` — a different long random secret
- `CLIENT_URL` — optional for this same-origin deployment; can be set to the deployed Render URL

Do not commit `.env`, `backend/.env`, `atlas-credentials.env`, or any real credentials.

## Local development

1. Start backend in `backend`: `npm install && npm run dev`
2. Start frontend in `frontend`: `npm install && npm run dev`

Vite proxies `/api` to `http://localhost:5000` during local development. In production, Express serves `frontend/dist` and the frontend calls the API on the same origin.
