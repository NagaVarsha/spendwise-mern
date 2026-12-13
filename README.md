# SpendWise – Expense Tracker (MERN)

A small full-stack app to log daily expenses, filter them, and see where the money goes.

**Problem solved:** people lose track of small, frequent spends. SpendWise gives a fast way to record them and shows a live per-category summary.

## Features
- Add, edit and delete expenses (title, amount, category, date, note)
- Search by title; filter by category and date range
- Live summary: total spent and per-category breakdown (MongoDB aggregation)
- Validation on both client and server, with clear error messages
- Centralised error handling (400 validation / bad id, 404, 500)
- Automated API tests (Jest + Supertest)

## Technologies Used
- **MongoDB** (Atlas) with **Mongoose**
- **Express.js** and **Node.js**
- **React** (Vite)
- **Jest** and **Supertest** for testing

## Architecture
```
React client (Vite)  --/api proxy-->  Express server  -->  MongoDB Atlas
 components, api.js                   routes -> controllers -> models
                                      middleware/errorHandler
```

```
server/  config/  models/  controllers/  routes/  middleware/  tests/
client/  src/components/  src/api.js  src/App.jsx
```

### API Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/expenses?category=&q=&from=&to=` | List expenses (filtered) |
| GET | `/api/expenses/summary` | Total and per-category totals |
| GET | `/api/expenses/categories` | Allowed categories |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

## Setup and Installation
**Prerequisites:** Node.js 18+, and a MongoDB database (local or MongoDB Atlas).

```bash
git clone https://github.com/NagaVarsha/spendwise-mern.git
cd spendwise-mern
npm run install:all
```

Create `server/.env` (copy from `server/.env.example`) and fill in your values:

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster-host>/spendwise?appName=<app>
MONGO_URI_TEST=mongodb+srv://<user>:<password>@<cluster-host>/spendwise_test?appName=<app>
```

The test database must be separate from the real one, because tests clear their collection.

## Running the Application
Use two terminals from the project root:

```bash
npm run server    # API on http://localhost:5000
npm run client    # App on http://localhost:5173
```

Open http://localhost:5173. To check the API, open http://localhost:5000/api/health.

## Testing
Run the automated tests:

```bash
npm test
```

**12 API tests pass.** They cover:
- Creating expenses and persistence in the database
- Validation (missing title, negative amount, invalid category)
- Listing and filtering by category
- Date range filtering (inclusive of the end date)
- Summary totals and per-category counts
- Update (including validation on update) and delete
- Malformed id (400), missing id (404) and unknown route (404)

**Manual testing:** add, edit and delete from the UI; empty form and amount of 0 show errors; filters and search update the list and summary; stopping the API shows an error banner in the UI.

## Screenshots
**Application overview**

![App overview](Screenshorts/Screenshot%202026-12-13%20171037.png)

**Expense list and filters**

![Expenses and filters](Screenshorts/Screenshot%202026-12-13%20171044.png)

**Summary and validation**

![Summary](Screenshorts/Screenshot%202026-12-13%20171209.png)

**Data stored in MongoDB Atlas**

![Atlas data](Screenshorts/Screenshot%202026-12-13%20171336.png)

**Passing tests**

![Tests passing](Screenshorts/Screenshot%202026-12-13%20171726.png)

## Known Limitations
- No user authentication (a single shared expense list)
- No pagination (suitable for small datasets)
- Amounts assumed to be in INR; no multi-currency support
- Error handler does not special-case duplicate-key errors (no unique fields exist)

## AI Development Experience (Code0)
I used the Code0 VS Code extension to understand and review parts of the codebase. I checked its output against the code and the test results myself.

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | Understand the summary endpoint | Explained `getSummary` step by step: `$match` using `buildFilter`, `$group` by category with `$sum` for total and count, `$sort` descending, then rounding and mapping to `byCategory`. | Compared the explanation with the code, and confirmed it with the passing `returns an accurate summary` test and the summary panel in the UI. | I can explain the aggregation pipeline myself. |
| 2 | Review error handling | Reviewed `errorHandler.js` and listed possible gaps: duplicate-key errors, `statusCode` vs `status`, invalid status values, `res.headersSent`, and other database errors. | Checked each point against my code: duplicate keys do not apply (no unique fields), body-parser errors already set `status`, and the handler order in `app.js` was already correct. | No change needed for this scope. `headersSent` noted as a possible hardening step. |
| 3 | Date-range filter test | Asked Code0's Test Writer agent to draft a test for the `from`/`to` filter. It searched my home folder instead of the project and returned nothing. | Wrote the test myself from `buildFilter`, using boundary dates, and ran it. | Test passes, bringing the suite to 12 tests. |

**Challenges with Code0:** repository indexing initially failed with `git ls-remote failed: Repository not found`. The cause was an old git repository in my home folder that was pointing to another project. I fixed the git setup by giving SpendWise its own repository, then used Code0's chat by pasting code directly for the explanation and review tasks.
