# TradeX — Stock Trading Simulation Platform

A full-stack MERN app for practicing stock trading with virtual funds, real
market data, and portfolio tracking.

## Stack
- **Frontend:** React, Redux Toolkit, React Router, Bootstrap 5, Chart.js
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt
- **Market data:** Finnhub (free tier), cached in MongoDB and refreshed via cron

---

## 1. Prerequisites (all free)
- Node.js v16+ and npm
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (no card required)
- A free [Finnhub](https://finnhub.io/register) API key

## 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env`:
- `MONGO_URI` — your Atlas connection string
- `JWT_SECRET` — any long random string
- `FINNHUB_API_KEY` — your Finnhub key

Seed starter stocks (AAPL, MSFT, GOOGL, AMZN, TSLA, META, NVDA, NFLX, JPM, DIS):
```bash
npm run seed
```

Start the API:
```bash
npm run dev
```
Server runs on `http://localhost:5000`. Health check: `GET /api/health`.

## 3. Frontend setup
```bash
cd frontend
npm install
npm start
```
Runs on `http://localhost:3000` and talks to the backend at
`http://localhost:5000/api` by default (override with `REACT_APP_API_URL`
in a `.env` file inside `frontend/` if needed).

## 4. Creating an admin user
There's no signup flow for admins by design (security). After registering a
normal account, promote it manually in MongoDB:
```js
// In MongoDB Atlas / Compass / mongosh
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```
Log out and back in — the Admin link will appear in the navbar.

## 5. How the caching layer works
Finnhub's free tier is rate-limited (~60 calls/min). The frontend **never**
calls Finnhub directly — it only reads stock prices from MongoDB. A cron job
(`backend/config/priceRefresher.js`, default every 5 minutes, configurable via
`STOCK_REFRESH_CRON` in `.env`) refreshes the cached prices for all active
stocks in the background. This keeps the app responsive and avoids hitting
rate limits regardless of how many users are active.

## 6. Project structure
```
backend/
  config/       # DB connection, Finnhub client, seed script, price cron
  controllers/  # Route handlers (auth, stocks, trade, portfolio, watchlist, admin)
  middleware/   # JWT auth, admin gating, error handler
  models/       # User, Stock, Portfolio, Transaction, Watchlist
  routes/       # Express routers
  server.js

frontend/
  src/
    components/ # Navbar, ProtectedRoute, StockTable, TradeModal
    pages/      # Login, Register, Dashboard, Portfolio, Watchlist, StockDetail, AdminPanel
    redux/      # authSlice, portfolioSlice, stockSlice, store
    services/   # axios instance with JWT interceptor
    App.js
```

## 7. Core feature checklist (maps to project epics)
- [x] Environment setup, Git-ready structure
- [x] MongoDB schema: Users, Stocks, Portfolios, Transactions, Watchlists
- [x] Registration/login, stock listing/search, buy/sell, watchlist, admin panel
- [x] JWT auth + role-based access control (user/admin), bcrypt password hashing
- [x] React + Bootstrap UI: navbar, dashboard, stock tables, trade modals, charts
- [x] Atomic buy/sell transactions (Mongo sessions) so balances can't corrupt
- [x] Cached pricing layer + cron refresher for scalability and rate-limit safety
- [x] Centralized error handling + request logging

## 8. Suggested next steps for polish
- Add pagination controls in the UI (backend already supports `page`/`limit`)
- Add a price-history chart per stock (Finnhub `/stock/candle` endpoint, cached daily)
- Add unit tests for the trade controller (buy/sell edge cases: insufficient funds, insufficient shares)
- Deploy: frontend → Vercel/Netlify, backend → Render/Railway free tier
