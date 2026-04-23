# SmartSeason Field Monitoring System

A full-stack web application for tracking crop progress across multiple fields during a growing season.

---

## Tech Stack

| Layer    | Technology                     |
|----------|-------------------------------|
| Backend  | Node.js + Express              |
| Frontend | React + Vite                   |
| Database | SQLite (via `better-sqlite3`)  |
| Auth     | JWT (`jsonwebtoken` + bcryptjs)|
| Styling  | Vanilla CSS (custom design system) |

---

## Setup Instructions

### Prerequisites

- Node.js v18 or later
- npm v9 or later

### 1. Clone the repository

```bash
git clone <repo-url>
cd "SmartSeason Farm"
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Seed the database

```bash
npm run seed
```

This creates `backend/smartseason.db` and populates it with demo users and sample field data.

### 4. Start the backend API

```bash
npm run dev
```

The API will run on `http://localhost:3001`.

### 5. Install frontend dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Demo Credentials

| Role    | Email                       | Password    |
|---------|-----------------------------|-------------|
| Admin   | admin@smartseason.farm      | Admin1234!  |
| Agent 1 | agent1@smartseason.farm     | Agent1234!  |
| Agent 2 | agent2@smartseason.farm     | Agent1234!  |

---

## Design Decisions

### SQLite instead of MySQL/PostgreSQL

SQLite was chosen over a full RDBMS to eliminate the need for a running database server, making setup as simple as `npm install && npm run seed`. It is still fully relational and the schema is compatible with PostgreSQL with minimal changes.

### Computed Field Status

Field status (`active`, `at-risk`, `completed`) is **never stored in the database**. It is derived on every API request by `src/utils/statusEngine.js`. This keeps the schema clean and the logic easy to test, audit, and change.

**Status Logic:**

| Status      | Condition                                                                    |
|-------------|------------------------------------------------------------------------------|
| `completed` | Stage is `harvested`                                                         |
| `at-risk`   | In-progress field with no update for 7+ days, OR planted 90+ days ago without harvest |
| `active`    | In-progress field updated within the last 7 days                             |

### JWT Authentication

Stateless JWT tokens are issued on login and expire after 24 hours. Tokens are stored in `localStorage` and attached to every API request via an Axios interceptor. A 401 response automatically redirects to the login page.

### Role-Based Access

- **Admin**: Full CRUD on fields, view all fields, manage agent accounts.
- **Agent**: Read and post updates only on their assigned fields.

Role guards are enforced both on the API (`requireRole` middleware) and in the UI (protected routes, conditional rendering).

### Monorepo Structure

Backend and frontend are kept in separate directories (`backend/` and `frontend/`) under a single repository. This provides clean separation of concerns while keeping everything in one place.

---

## Assumptions

1. A field can only be assigned to one agent at a time.
2. Admins can also post field updates (not just agents).
3. Deleting an agent unassigns them from all fields but does not delete the fields or their update history.
4. The system does not implement email verification or password reset flows.
5. SQLite is sufficient for the scale required by this assessment.

---

## Project Structure

```
SmartSeason Farm/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── db/              # SQLite connection + seed script
│   │   ├── middleware/      # JWT auth + role guard
│   │   ├── routes/          # Express route definitions
│   │   └── utils/
│   │       └── statusEngine.js   # Field status computation
│   └── app.js               # Express entry point
├── frontend/
│   └── src/
│       ├── api/             # Axios client
│       ├── components/      # Reusable UI components
│       ├── pages/           # Route-level page components
│       ├── store/           # Zustand auth store
│       └── styles/          # CSS design system
└── README.md
```
