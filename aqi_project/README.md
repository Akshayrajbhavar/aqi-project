# City AQI Search - Full Project (Backend + Frontend)

## What I created for you
- A Node.js/Express backend (folder: backend) that queries the WAQI (AQICN) API, caches responses, and exposes REST endpoints:
  - GET /api/search?city={name}
  - GET /api/feed/:uid
- A React frontend (folder: frontend) that allows searching for city AQI and viewing detailed pollutant info.

## How to run locally (step-by-step)
1. Install Node.js (v16+ recommended) and npm.

2. Backend:
   - cd backend
   - Copy `.env.example` to `.env` and **set** WAQI_TOKEN to your token from https://aqicn.org/data-platform/token/
   - Run:
     ```
     npm install
     npm run dev   # optional: needs nodemon
     npm start
     ```
   - Backend default port: 4000. You can change PORT in `.env`.

3. Frontend:
   - cd frontend
   - Run:
     ```
     npm install
     npm start
     ```
   - Frontend runs on http://localhost:3000 and proxies API calls to the backend (http://localhost:4000).

## Important changes you must do on your system
- Obtain a WAQI token and put it in `backend/.env` as `WAQI_TOKEN=YOUR_TOKEN`.
- If your system blocks outbound requests or the WAQI API blocks your token, search and feed endpoints will return errors. Ensure your machine has internet access when testing.
- If port 4000 is in use, change `PORT` in `backend/.env` and update the `proxy` field in `frontend/package.json` accordingly.

## Files included (high level)
- backend/: server.js, routes/, cache.js, package.json, .env.example
- frontend/: package.json, public/index.html, src/App.js, src/index.js, src/App.css

## Notes & next steps
- This project requires `npm install` for both backend and frontend. The zip does NOT include node_modules.
- For production readiness consider adding:
  - Rate limiting (express-rate-limit)
  - Authentication for API usage
  - Redis-backed cache for persistence
  - Tests (jest + supertest)

If you want, I can:
- Generate Dockerfile(s) and docker-compose.yml so you can run everything with Docker.
- Add unit tests and a GitHub Actions workflow.
- Push this exact project to a public GitHub repo for you (you'll need to supply the repo name or I can create a template and give instructions).
