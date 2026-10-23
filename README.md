# TradeX 📈 — Stock Trading Simulation Platform

A full-stack MERN application that lets users practice stock trading with
virtual funds and real, live US market data — with zero financial risk.

🔗 **Live Demo:**https://tradex-mern.onrender.com
📦 **GitHub:** https://github.com/SamarthAY12/TradeX-MERN
🔗 **Drive link** https://drive.google.com/drive/folders/1QHI6PRzDm_1oWI1q_3a6KgI_CIOxJ_N_?usp=drive_link (including all phase wise doc and demo video) 

---

## Overview

TradeX simulates a real brokerage experience: users get $100,000 in virtual
cash, browse live-priced US stocks, execute buy/sell trades, and track
portfolio performance with real-time gain/loss calculations — all backed by
real market data from the Finnhub API.

## Key Features

- 🔐 **JWT authentication** with bcrypt password hashing and role-based
  access control (user / admin)
- 📊 **Live market data**, cached in MongoDB and refreshed every 5 minutes
  via a scheduled cron job — avoids hammering the free-tier API and keeps
  the app fast
- 💰 **Atomic buy/sell engine** using MongoDB transactions, ensuring cash
  balance and holdings can never desync even under concurrent requests
- 📈 **Portfolio analytics** — real-time market value, gain/loss %, and net
  worth calculated server-side per holding
- ⭐ **Watchlist** to track stocks before buying
- 🛠️ **Admin panel** for managing the stock listing (add/deactivate) and
  viewing registered users
- 📱 Responsive UI built with React, Redux Toolkit, and Bootstrap 5

## Tech Stack

**Frontend:** React, Redux Toolkit, React Router, Bootstrap 5, Chart.js, Axios
**Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, node-cron
**External API:** Finnhub (real-time US stock quotes)
**Deployment:** Render (single service serving both API and frontend build)

## Architecture Highlights

- Stock prices are never fetched live per-request — a background cron job
  caches them in MongoDB, so the frontend only ever talks to our own API
- Trade execution uses MongoDB sessions to atomically update cash balance,
  holdings, and transaction history in a single unit — preventing corrupted
  balances if a request fails mid-way
- Role-based middleware protects admin routes both server-side and in the UI
- In production, Express serves the compiled React build directly, so the
  entire app runs from a single URL and a single deployed service

## Project Structure
