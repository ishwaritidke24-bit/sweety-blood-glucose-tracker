# Sweety – Blood Glucose Tracker

**Your daily health, made easier.**

Sweety is a calm, intuitive blood glucose tracking web application designed for diabetes patients who want to record their daily readings and understand their progress without technical clutter.

## Tech Stack

- **Frontend:** React, JavaScript, CSS (custom design tokens), Vite, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (`pg`)
- **Authentication:** bcrypt, JSON Web Tokens (JWT)
- **Testing:** Jest, Supertest

## Project Structure

```text
Sweety – Blood Glucose Tracker/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components (Button, StatusBadge, SummaryCard, etc.)
│   │   ├── context/        # Application state (demo auth & readings for Phase 1)
│   │   ├── data/           # Realistic demo readings & glucose target helpers
│   │   ├── layouts/        # AuthLayout and responsive AppLayout (sidebar + mobile nav)
│   │   ├── pages/          # Login, Signup, Dashboard, My Readings, Add/Edit Form, Reports
│   │   └── styles/         # CSS design tokens and global styles
└── server/                 # Node.js + Express backend
    ├── src/
    │   ├── config/         # PostgreSQL pool config (db.js) & SQL schema (schema.sql)
    │   ├── controllers/    # Route controllers
    │   ├── middleware/     # Centralized error handling & future auth middleware
    │   ├── models/         # Database models (upcoming phases)
    │   ├── routes/         # Express route definitions
    │   └── utils/          # AppError, API response helpers, validation utilities
    └── tests/              # Jest + Supertest unit & integration tests
```

## PostgreSQL Setup

### 1. Install PostgreSQL

- **Windows / macOS:** Install PostgreSQL 15+ from [postgresql.org](https://www.postgresql.org/download/) (includes `psql` and pgAdmin).
- **Linux (Ubuntu/Debian):**
  ```bash
  sudo apt update && sudo apt install postgresql postgresql-contrib
  ```

### 2. Create Databases (Development & Test)

Create a dedicated database for development and a separate one for automated tests so tests never touch development/production data:

```bash
psql -U postgres -c "CREATE DATABASE sweety_db;"
psql -U postgres -c "CREATE DATABASE sweety_test_db;"
```

### 3. Execute `schema.sql`

Run the schema script against both databases:

```bash
psql -U postgres -d sweety_db -f server/src/config/schema.sql
psql -U postgres -d sweety_test_db -f server/src/config/schema.sql
```

The schema creates:
- `users` (UUID primary key, trimmed lowercase email constraint & trigger, `password_hash`, timestamps)
- `glucose_readings` (UUID primary key, `user_id` FK with `ON DELETE CASCADE`, `reading_date`, `time_slot` check constraint, integer `value` 40–600 check constraint, unique `(user_id, reading_date, time_slot)`, concurrency-safe trigger enforcing max 4 readings per user per date, and user/date indexes)

## Getting Started

### 1. Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your local PostgreSQL credentials:

```bash
cd server
cp .env.example .env
```

Key variables in `server/.env`:
- `PORT=5000`
- `CLIENT_URL=http://localhost:5173`
- `DATABASE_URL` (optional; takes precedence when set) or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `TEST_DATABASE_URL` or `TEST_DB_HOST`, `TEST_DB_PORT`, `TEST_DB_NAME`, `TEST_DB_USER`, `TEST_DB_PASSWORD`

### 2. Start the Backend

```bash
cd server
npm install
npm run dev
```

The API server starts on `http://localhost:5000`. Verify it with:

```bash
curl http://localhost:5000/api/health
```

### 3. Run Backend Tests

```bash
cd server
npm test
```

> **Note:** Unit and API tests run without a live database. The PostgreSQL integration test in `server/tests/db.integration.test.js` runs automatically when `TEST_DATABASE_URL` or `TEST_DB_PASSWORD` is configured in your environment.

### 4. Start the Frontend

```bash
cd client
npm install
npm run dev
```

The frontend starts on `http://localhost:5173`.
