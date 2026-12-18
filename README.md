# Sweety – Blood Glucose Tracker

**Your daily health, made easier.**

Sweety is a full-stack blood glucose tracking web application built for diabetes patients who want a calm, intuitive way to record daily readings, review history, and understand daily and monthly progress without technical jargon.

---

## 1. Problem It Solves

Managing diabetes requires consistent daily tracking around meals and fasting periods, yet many tracking tools are either cluttered with complex medical/technical jargon or buried in spreadsheets. Sweety provides a reassuring, patient-friendly interface that makes it immediately clear how to log a reading, view daily check-ins, edit or remove entries, and review daily and monthly summaries.

## 2. Main Features

- **Patient-friendly Authentication:** Email/password signup and login with `bcrypt` hashing and JWT session persistence.
- **Daily Check-In Dashboard:** Displays personalized greeting, today's date, four daily time-slot cards (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`), daily summary metrics, and recent readings.
- **Glucose Readings Management (CRUD):** Add, view, filter by time slot or date, edit, and delete readings with confirmation dialogs.
- **Database-Enforced Rules:** Whole-integer values (`40–600 mg/dL`), no future dates, one reading per user/date/time slot, and maximum 4 readings per user per day enforced at both the API and PostgreSQL levels.
- **Daily & Monthly Reports:** Backend-computed Daily, Month-to-date, and Previous-month reports with highest, lowest, 1-decimal average, and reading count.
- **Responsive Design:** Desktop sidebar navigation and mobile top/bottom navigation built with custom CSS design tokens.

## 3. Technology Stack

- **Frontend:** React, JavaScript, CSS (custom design tokens), Vite, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (`pg` connection pool)
- **Authentication & Security:** `bcrypt`, `jsonwebtoken` (JWT)
- **Testing:** Jest, Supertest

## 4. Architecture Overview

- `client/` is a React + Vite SPA using `SweetyContext` and `fetch` (`client/src/utils/api.js`) to communicate with the Express API via Vite's `/api` proxy (`http://localhost:5000`).
- `server/` is a layered Express API (`routes/` → `controllers/` → `models/` → PostgreSQL `pg` pool) with centralized error handling (`errorHandler.js`) and JWT auth middleware (`requireAuth`).
- PostgreSQL enforces data integrity via `CHECK` constraints, `UNIQUE` indexes, `ON DELETE CASCADE` foreign keys, and PL/pgSQL triggers (`trg_users_normalize_email`, `trg_glucose_readings_max_daily`, `set_updated_at`).

## 5. Folder Structure

```text
Sweety – Blood Glucose Tracker/
├── client/
│   ├── src/
│   │   ├── components/     # BrandLogo, Button, StatusBadge, SummaryCard, ReadingsTable, ConfirmDialog
│   │   ├── context/        # SweetyContext (JWT session + readings state)
│   │   ├── data/           # Time-slot definitions, status classification, date helpers
│   │   ├── layouts/        # AuthLayout, AppLayout (desktop sidebar + mobile nav)
│   │   ├── pages/          # LoginPage, SignupPage, DashboardPage, ReadingsPage, ReadingFormPage, ReportsPage
│   │   ├── styles/         # tokens.css, global.css
│   │   └── utils/          # api.js (fetch + Bearer token handling)
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/         # db.js (pg Pool + transactions), schema.sql
│   │   ├── controllers/    # healthController, authController, readingController, reportController
│   │   ├── middleware/     # authMiddleware (requireAuth), errorHandler
│   │   ├── models/         # userModel, readingModel, reportModel
│   │   ├── routes/         # healthRoutes, authRoutes, readingRoutes, reportRoutes
│   │   ├── utils/          # AppError, apiResponse, jwt, validation, seed.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/              # health.test.js, validation.test.js, db.integration.test.js, auth.test.js, readings.test.js, reports.test.js
│   └── .env.example
├── .gitignore
└── README.md
```

## 6. Prerequisites

- **Node.js** 18+ (tested with v22.17.1)
- **PostgreSQL** 15+ (tested with PostgreSQL 19 on Windows)

## 7. PostgreSQL Database Creation (Windows PowerShell)

Create both the main database and a separate test database:

```powershell
psql -U postgres -c "CREATE DATABASE sweety_db;"
psql -U postgres -c "CREATE DATABASE sweety_test_db;"
```

*(If `psql` is not in your `PATH`, use the full path, e.g. `& "C:\Program Files\PostgreSQL\19\bin\psql.exe" -U postgres -c "CREATE DATABASE sweety_db;"`.)*

## 8. Environment Variable Setup

Copy `server/.env.example` to `server/.env` and fill in your credentials:

```powershell
Copy-Item server\.env.example server\.env
```

Variables in `server/.env`:
- `PORT=5000`
- `CLIENT_URL=http://localhost:5173`
- `DB_HOST`, `DB_PORT`, `DB_NAME=sweety_db`, `DB_USER=postgres`, `DB_PASSWORD` (or `DATABASE_URL`)
- `TEST_DB_HOST`, `TEST_DB_PORT`, `TEST_DB_NAME=sweety_test_db`, `TEST_DB_USER=postgres`, `TEST_DB_PASSWORD` (or `TEST_DATABASE_URL`)
- `JWT_SECRET` (use a long random string), `JWT_EXPIRES_IN=7d`, `BCRYPT_SALT_ROUNDS=10`

> **Tip:** If your PostgreSQL password contains `#` or spaces, wrap it in double quotes in `server/.env` (e.g. `DB_PASSWORD="my#password"`).

## 9. Database Schema Setup

Execute `server/src/config/schema.sql` against both databases:

```powershell
psql -U postgres -d sweety_db -f server/src/config/schema.sql
psql -U postgres -d sweety_test_db -f server/src/config/schema.sql
```

## 10. Running the Application (Windows PowerShell)

**Backend:**
```powershell
cd server
npm install
npm run dev
```
Starts Express API at `http://localhost:5000` (`GET /api/health` verifies server & PostgreSQL connectivity).

**Frontend:**
```powershell
cd client
npm install
npm run dev
```
Starts Vite dev server at `http://localhost:5173`.

## 11. API Endpoint Documentation

### Health
- `GET /api/health` — Returns service and PostgreSQL connection status (`200` when connected/not configured, `503` when disconnected).

### Authentication
- `POST /api/auth/signup` — Body: `{ name, email, password }` → `201` `{ success: true, data: { token, user } }`
- `POST /api/auth/login` — Body: `{ email, password }` → `200` `{ success: true, data: { token, user } }`
- `GET /api/auth/me` *(Bearer JWT)* — Returns `200` `{ success: true, data: { user } }`

### Glucose Readings *(All require `Authorization: Bearer <token>`)*
- `POST /api/readings` — Body: `{ reading_date, time_slot, value }` → `201` `{ success: true, data: { reading } }`
- `GET /api/readings` *(optional `?date=YYYY-MM-DD`)* — Returns `200` `{ success: true, data: { readings } }`
- `GET /api/readings/:id` — Returns `200` `{ success: true, data: { reading } }` or `404`
- `PUT /api/readings/:id` — Body: `{ reading_date, time_slot, value }` → `200` `{ success: true, data: { reading } }`
- `DELETE /api/readings/:id` — Returns `200` `{ success: true, data: { deleted: true } }` or `404`

### Reports *(All require `Authorization: Bearer <token>`)*
- `GET /api/reports/daily?date=YYYY-MM-DD` — Selected date's readings + `{ highest, lowest, average, count }`
- `GET /api/reports/month-to-date?date=YYYY-MM-DD` — 1st of selected month through `date` inclusive + summary
- `GET /api/reports/previous-month?date=YYYY-MM-DD` — Complete previous calendar month + summary

## 12. Authentication, Validation & Report Rules

- **Authentication:** Passwords are hashed with `bcrypt` (`BCRYPT_SALT_ROUNDS`, default `10`). Login and signup issue a signed JWT (`sub: user.id`). `requireAuth` verifies the Bearer token and sets `req.user.id` on every protected request.
- **Glucose Validation Rules:**
  - `reading_date`: Valid `YYYY-MM-DD` calendar date, not in the future.
  - `time_slot`: Must be one of `morning`, `after_breakfast`, `after_lunch`, `after_dinner`.
  - `value`: Whole integer between `40` and `600` mg/dL.
  - Uniqueness & Daily Limit: One reading per user/date/time slot (`409` on duplicate) and maximum 4 readings per user per date (`pg_advisory_xact_lock` + PostgreSQL trigger).
- **Report Calculation Rules:**
  - Computed directly in PostgreSQL from the authenticated user's readings.
  - `average` is rounded to 1 decimal place (`ROUND(AVG(value), 1)`).
  - Empty periods return `{ highest: null, lowest: null, average: null, count: 0 }`.

## 13. Running Backend Tests

```powershell
cd server
npm test
```

Integration tests use `sweety_test_db` (`NODE_ENV=test`) and clean up test-created records automatically without touching `sweety_db`.

## 14. Seed Script & Demo Account (Assessment-Only)

To populate `sweety_db` with an assessment demo account and realistic sample readings across today, recent days, and the previous month:

```powershell
cd server
npm run seed
```

- **Idempotent:** Re-running `npm run seed` skips existing records and never overwrites existing user passwords.
- **Assessment-only demo credentials:**
  - Email: `maya.patel@sweety.demo`
  - Password: `SweetyDemo123`

## 15. Screenshots

Add captured screenshots of the running application here before final submission:
- `Login` / `Signup`
- `Dashboard Overview`
- `Add Reading Form`
- `My Readings`
- `Daily & Monthly Reports`

## 16. Security & Privacy Notes

- `server/.env` is excluded from Git via `.gitignore` and never committed.
- Password hashes are never returned in any API response.
- All SQL queries are parameterized; reading and report endpoints strictly scope every query to `req.user.id`.
- Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`) are enabled and `X-Powered-By` is disabled.
