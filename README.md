# 🎉 EventHive API

> A modular backend for an **Event & Ticket Booking Platform**: community events, ticket reservations with seat-count inventory, and role-based event organization.

Built with **Node.js, TypeScript, Express 5 and PostgreSQL** (raw SQL with the native `pg` driver, no ORM).

| | |
| :--- | :--- |
| 🌐 **Live API** | _Coming soon (will be deployed on Render)_ |
| 🎥 **Interview Video** | _Coming soon_ |
| 📦 **Repository** | `https://github.com/https://github.com/quietwithsuborno/bootcamp-assignment-2-eventhive-api/eventhive-api` |

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| Node.js 24 (LTS) | Runtime |
| TypeScript (`strict: true`) | Type safety |
| Express 5 | Web framework (feature-based, layered architecture) |
| PostgreSQL (NeonDB) | Relational database |
| `pg` (`Pool`) | Native PostgreSQL driver with connection pooling |
| Raw SQL | Parameterized queries only (`$1, $2, ...`) to prevent SQL injection |
| bcrypt | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable loading |

---

## 👥 User Roles

| Role | Permissions |
| :--- | :--- |
| **attendee** | Register, log in, browse and search events, book tickets, view and cancel own bookings |
| **organizer** | Everything an attendee can do (except booking their own events), plus create, update and delete their own events |

---

## 📂 Project Structure

```text
eventhive-api/
├── database/
│   └── schema.sql            # SQL for users, events and bookings tables
├── src/
│   ├── app.ts                # Express app: middleware, routes, error handler
│   ├── server.ts             # Checks the DB connection, then starts the server
│   ├── config/
│   │   ├── env.ts            # Loads and validates environment variables
│   │   └── db.ts             # PostgreSQL connection pool
│   ├── middleware/
│   │   └── error.middleware.ts   # Centralized error handler
│   ├── utils/
│   │   └── AppError.ts       # Custom error class with HTTP status code
│   └── modules/
│       ├── auth/             # (in progress)
│       ├── event/            # (in progress)
│       └── booking/          # (in progress)
├── .env.example
├── package.json
└── tsconfig.json
```

Each module will follow the layered flow: **route → controller → service**.

---

## ⚙️ Setup Instructions

**Prerequisites:** Node.js 22.x or 24.x, and a PostgreSQL database (for example a free NeonDB project).

**1. Clone and install**

```bash
git clone https://github.com/https://github.com/quietwithsuborno/bootcamp-assignment-2-eventhive-api/eventhive-api.git
cd eventhive-api
npm install
```

**2. Create the `.env` file**

Copy `.env.example` to `.env` and fill in the values (see the table below).

**3. Create the database tables**

Run the SQL in `database/schema.sql` on your database (for example in the NeonDB **SQL Editor**). Run it in order: `users`, then `events`, then `bookings`, because the later tables reference the earlier ones.

**4. Start the development server**

```bash
npm run dev
```

If everything is correct, the terminal shows:

```text
Database connected
Server is running on port 5000
```

### Available scripts

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Runs the server with `tsx watch` (auto-restarts on file changes) |
| `npm run build` | Compiles TypeScript to JavaScript in `dist/` |
| `npm start` | Runs the compiled server from `dist/server.js` |

---

## 🔑 Environment Variables

`.env.example`:

```env
PORT=
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRES_IN=
```

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port the server listens on (defaults to `5000`) | `5000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@host/dbname?sslmode=require` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | any long random string |
| `JWT_EXPIRES_IN` | How long a login token stays valid | `7d` |

> The server stops at startup with a clear message if `DATABASE_URL`, `JWT_SECRET` or `JWT_EXPIRES_IN` is missing.

---

## 🗄️ Database Schema

All rules are enforced at the database level with `NOT NULL`, `UNIQUE`, `CHECK` and foreign key constraints, in addition to application checks.

**`users`**: `id`, `name`, `email` (unique), `password` (bcrypt hash, never returned), `role` (`attendee` | `organizer`, default `attendee`), `created_at`, `updated_at`

**`events`**: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats` (> 0), `available_seats` (between 0 and `total_seats`), `price` (`NUMERIC(10,2)`, ≥ 0), `organizer_id` → `users.id`, `created_at`, `updated_at`

**`bookings`**: `id`, `event_id` → `events.id` (**ON DELETE CASCADE**), `attendee_id` → `users.id`, `tickets_booked` (> 0), `total_price` (`NUMERIC(10,2)`), `status` (`confirmed` | `cancelled`, default `confirmed`), `created_at`, `updated_at`

---

## 🌐 API Endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `POST` | `/auth/signup` | Public | 🚧 Planned |
| 2 | `POST` | `/auth/login` | Public | 🚧 Planned |
| 3 | `POST` | `/events` | Organizer | 🚧 Planned |
| 4 | `GET` | `/events` (optional `?search=`) | Public | 🚧 Planned |
| 5 | `GET` | `/events/:id` | Public | 🚧 Planned |
| 6 | `PATCH` | `/events/:id` | Event owner (organizer) | 🚧 Planned |
| 7 | `DELETE` | `/events/:id` | Event owner (organizer) | 🚧 Planned |
| 8 | `POST` | `/bookings` | Attendee or organizer | 🚧 Planned |
| 9 | `GET` | `/bookings` | Authenticated user | 🚧 Planned |
| 10 | `PATCH` | `/bookings/:id/cancel` | Booking owner | 🚧 Planned |

Protected endpoints accept the token as `Authorization: Bearer <token>` or `Authorization: <token>`.

Detailed request and response examples will be added as each endpoint is completed.

### Response format

**Success**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error**

```json
{
  "success": false,
  "message": "Error description"
}
```

Unexpected errors return `500` with a generic message. Stack traces and raw SQL errors are only logged on the server, never sent to the client.

---

## 🗓️ Development Plan

The project is planned over 4 days:

| Day | Date | Focus | Status |
| :--- | :--- | :--- | :--- |
| Day 1 | Nov 29, 2026 | Project setup, environment config, database schema, error handling | ✅ Done |
| Day 2 | Nov 30, 2026 | Authentication (signup, login, JWT, auth and role middleware), create and read events, first deployment | ⏳ Next |
| Day 3 | Dec 01, 2026 | Update and delete events, all booking endpoints (with transactions) | ⏳ |
| Day 4 | Dec 02, 2026 | Full testing of every success and error case, final deployment, documentation, interview video | ⏳ |

---

## 📝 Development Log

### Day 1: Foundation and Database (Nov 29, 2026)

**What I built**

- Set up a TypeScript project with strict mode, Express 5 and `tsx` for development. Pinned Node.js to `24.x` in `package.json` (`engines`) so the deployment platform uses the same version.
- Added environment configuration in `config/env.ts`. A small `required()` helper reads each variable from `.env` and stops the server at startup if one is missing. This also gives strict TypeScript a guaranteed `string` instead of `string | undefined`.
- Split the app into `app.ts` (Express app, middleware, routes) and `server.ts` (starts the server).
- Created a PostgreSQL database on NeonDB and connected it through a `pg` connection `Pool` in `config/db.ts`. On startup, `server.ts` runs `SELECT NOW()` to confirm the database is reachable before listening for requests.
- Designed the `users`, `events` and `bookings` tables in `database/schema.sql` with `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `DEFAULT` and `CHECK` constraints. `bookings.event_id` uses `ON DELETE CASCADE` so cancelled bookings are removed together with their event.
- Built centralized error handling: an `AppError` class that carries an HTTP status code, and a 4-parameter error middleware registered last in `app.ts`. Tested it with temporary routes: an `AppError` returned its own status and message, while an unexpected error returned a generic `500` and the real error appeared only in the server terminal.

**What I learned**

- How a connection pool reuses database connections instead of opening a new one for every request.
- The difference between a column-level `CHECK` and a table-level `CHECK` (used for `available_seats`, which depends on `total_seats`).
- Why `price` uses `NUMERIC(10,2)`: it keeps exact decimal values, and the `pg` driver returns it as a string such as `"1500.00"`.
- Named exports are imported with `{ }`, default exports without them, and import paths should not end in `.ts`.
- Express 5 forwards errors from `async` route handlers to the error middleware automatically.

---

## 🎥 Technical Interview Video

_Link will be added here._