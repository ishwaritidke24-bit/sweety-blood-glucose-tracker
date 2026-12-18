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
    │   ├── config/         # PostgreSQL pool config & SQL schema
    │   ├── controllers/    # Route controllers
    │   ├── middleware/     # Auth & validation middleware (Phase 2)
    │   ├── models/         # Database models (Phase 2)
    │   ├── routes/         # Express route definitions
    │   └── utils/          # Shared helpers (Phase 2)
    └── tests/              # Jest + Supertest API tests
```

## Getting Started

### 1. Backend Setup

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

The API server starts on `http://localhost:5000` with a health check at `GET /api/health`.

To run backend tests:

```bash
cd server
npm test
```

### 2. Frontend Setup

```bash
cd client
npm install
npm run dev
```

The frontend starts on `http://localhost:5173`.
