# SpendWise – Expense Tracker (MERN)

A small full-stack app to log daily expenses, filter them, and see where the money goes.
**Problem solved:** people lose track of small, frequent spends; SpendWise gives a fast way to record them and a live per-category summary.

## Features
- Add, edit, delete expenses (title, amount, category, date, note)
- Search by title, filter by category and date range
- Live summary: total spent + per-category breakdown (MongoDB aggregation)
- Validation on both client and server, clear error messages
- Centralised error handling (400 validation / bad id, 404, 500)
- Automated API tests (Jest + Supertest)

## Tech stack
MongoDB + Mongoose · Express.js · React (Vite) · Node.js · Jest/Supertest

## Architecture
```
client (React, Vite)  --/api proxy-->  server (Express)  -->  MongoDB
  components/ api.js                   routes -> controllers -> models
                                       middleware/errorHandler
```
```
server/ config/ models/ controllers/ routes/ middleware/ tests/
client/ src/components  src/api.js  src/App.jsx
```

### API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/expenses?category=&q=&from=&to= | List (filtered) |
| GET | /api/expenses/summary | Total + per-category totals |
| GET | /api/expenses/categories | Allowed categories |
| POST | /api/expenses | Create |
| PUT | /api/expenses/:id | Update |
| DELETE | /api/expenses/:id | Delete |

## Setup
Prerequisites: Node 18+, MongoDB running locally (or an Atlas URI).
```bash
npm run install:all
cp server/.env.example server/.env      # edit MONGO_URI if needed
```

## Run
```bash
npm run server     # API on http://localhost:5000
npm run client     # UI  on http://localhost:5173  (second terminal)
npm test           # API tests (uses MONGO_URI_TEST database)
```

## Screenshots
_Add 2–3 screenshots here (form, list + filters, summary)._

## Testing
- Automated: 12 API tests covering create/validation, filtering, summary maths, update, delete, bad id (400), missing id (404), unknown route (404).
- Manual: add / edit / delete from UI, empty state, server-down error banner, invalid form input.

## Known limitations
- No user authentication (single shared list)
- No pagination (fine for small datasets)
- Amounts assumed in INR; no multi-currency

## AI development experience (Code0)
_Fill this in honestly with your own experience._

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
