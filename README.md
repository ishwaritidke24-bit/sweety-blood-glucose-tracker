# Sweety – Blood Glucose Tracker

**Your daily health, made easier.**

Sweety is a full-stack blood glucose tracking web application designed for diabetes patients who want a calm, intuitive way to log daily readings, manage history, and review daily and monthly progress.

---

## Demo Video

[Watch a short screen recording of Sweety in action](https://drive.google.com/file/d/1Lt3gobaDJg2Tr0PtBYXFmAmLxY3cj_Z9/view?usp=sharing)

---

## Screenshots

<table width="100%">
  <tr>
    <th width="33%" align="center">Dashboard Overview</th>
    <th width="33%" align="center">Daily &amp; Monthly Reports</th>
    <th width="33%" align="center">Reading History</th>
  </tr>
  <tr>
    <td width="33%" valign="top" align="center">
      <img src="docs/screenshots/dashboard.png" alt="Dashboard Overview" width="100%" />
    </td>
    <td width="33%" valign="top" align="center">
      <img src="docs/screenshots/reports.png" alt="Daily and Monthly Reports" width="100%" />
    </td>
    <td width="33%" valign="top" align="center">
      <img src="docs/screenshots/reading-history.png" alt="Reading History" width="100%" />
    </td>
  </tr>
</table>

<table width="100%">
  <tr>
    <th width="33%" align="center">Add Glucose Reading</th>
    <th width="33%" align="center">Login</th>
    <th width="33%" align="center">Signup</th>
  </tr>
  <tr>
    <td width="33%" valign="top" align="center">
      <img src="docs/screenshots/add-reading.png" alt="Add Glucose Reading" width="100%" />
    </td>
    <td width="33%" valign="top" align="center">
      <img src="docs/screenshots/login.png" alt="Login" width="100%" />
    </td>
    <td width="33%" valign="top" align="center">
      <img src="docs/screenshots/signup.png" alt="Signup" width="100%" />
    </td>
  </tr>
</table>

---

## Key Features

- **Secure Authentication:** Email/password signup and login with `bcrypt` hashing and JWT session persistence.
- **Daily Check-In Dashboard:** Four daily time-slot cards (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`), daily summary metrics, and recent readings.
- **Readings CRUD:** Add, filter by date or time slot, edit, and delete readings with confirmation dialogs.
- **Database-Enforced Integrity:** Whole-integer values (`40–600 mg/dL`), no future dates, unique user/date/slot constraint, and a concurrency-safe max-4-readings-per-day trigger.
- **Reports:** Backend-computed Daily, Month-to-date, and Previous-month summaries (highest, lowest, 1-decimal average, and reading count).

---

## Tech Stack

- **Frontend:** React, JavaScript, CSS, Vite, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (`pg`)
- **Auth & Security:** `bcrypt`, `jsonwebtoken` (JWT)
- **Testing:** Jest, Supertest

---

## Installation & Local Setup

### Prerequisites
- **Node.js** 18+
- **PostgreSQL** 15+

### 1. Install Dependencies

```powershell
cd server
npm install

cd ..\client
npm install
```

### 2. Database Setup

Create the main and test PostgreSQL databases:

```powershell
psql -U postgres -c "CREATE DATABASE sweety_db;"
psql -U postgres -c "CREATE DATABASE sweety_test_db;"
```

Copy `server/.env.example` to `server/.env` and update your PostgreSQL password and `JWT_SECRET`:

```powershell
Copy-Item server\.env.example server\.env
```

Initialize the schema on both databases:

```powershell
psql -U postgres -d sweety_db -f server/src/config/schema.sql
psql -U postgres -d sweety_test_db -f server/src/config/schema.sql
```

*(Optional)* Seed the main database (`sweety_db`) with the assessment demo account and sample readings:

```powershell
cd server
npm run seed
```

### 3. Run the Server

```powershell
cd server
npm run dev
```

Runs the Express API on `http://localhost:5000` (`npm start` for production mode).

### 4. Run the Client

```powershell
cd client
npm run dev
```

Runs the Vite frontend on `http://localhost:5173`.

---

## Demo Account (Assessment Only)

After running `npm run seed`, sign in at `http://localhost:5173/login` with:
- **Email:** `maya.patel@sweety.demo`
- **Password:** `SweetyDemo123`

---

## Running Tests

Run the backend unit and PostgreSQL integration test suite (uses `sweety_test_db` and leaves `sweety_db` untouched):

```powershell
cd server
npm test
```

Verified suite: **6 test suites, 47 tests passing** (`auth.test.js`, `readings.test.js`, `reports.test.js`, `health.test.js`, `db.integration.test.js`, `validation.test.js`).

---

## Notes

### Assumptions
- Each user can record a maximum of four readings per day, one per time slot.
- Glucose values are recorded in mg/dL.
- Users can access only their own readings and reports.
- Monthly reports cover the previous complete calendar month.
- Glucose status colors use illustrative ranges; individual targets may vary.

### Future Improvements
- Add pagination to reading history.
- Introduce interactive glucose trend charts.
- Add frontend component and integration tests.
- Support doctor-patient access and report sharing.
- Add configurable glucose target ranges and reminders.
