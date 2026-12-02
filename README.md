# 🎉 EventHive API

> A modular backend for an **Event & Ticket Booking Platform**: community events, ticket reservations with seat-count inventory, and role-based event organization.

Built with **Node.js, TypeScript, Express 5 and PostgreSQL** (raw SQL with the native `pg` driver, no ORM).

| | |
| :--- | :--- |
| 🌐 **Live API** | https://eventhive-api-hxkq.onrender.com |
| 🎥 **Interview Video** | _VIDEO_LINK_HERE_ |
| 📦 **Repository** | https://github.com/quietwithsuborno/bootcamp-assignment-2-eventhive-api |

> The live API runs on Render's free plan. If it has been idle, the first request can take 30–50 seconds while the server wakes up.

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
| bcrypt | Password hashing (10 salt rounds) |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable loading |
| Render | Deployment |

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
│   └── schema.sql                  # SQL for users, events and bookings tables
├── src/
│   ├── app.ts                      # Express app: middleware, routes, error handler
│   ├── server.ts                   # Checks the DB connection, then starts the server
│   ├── config/
│   │   ├── env.ts                  # Loads and validates environment variables
│   │   └── db.ts                   # PostgreSQL connection pool
│   ├── middleware/
│   │   ├── auth.middleware.ts      # authenticate (JWT check) and authorize (role check)
│   │   └── error.middleware.ts     # Centralized error handler
│   ├── types/
│   │   └── express.d.ts            # Adds req.user to Express's Request type
│   ├── utils/
│   │   ├── AppError.ts             # Custom error class with status code and field errors
│   │   └── parseId.ts              # Validates :id route parameters
│   └── modules/
│       ├── auth/                   # route, controller, validation, service
│       ├── event/                  # route, controller, validation, service
│       └── booking/                # route, controller, validation, service
├── requests.http                   # Local test requests (VS Code REST Client)
├── live.http                       # Smoke test against the live deployment
├── .env.example
├── package.json
└── tsconfig.json
```

Each module follows the layered flow: **route → controller → validation → service → database**.

- **route**: maps a URL and HTTP method to a controller, with middleware (`authenticate`, `authorize`) where needed
- **controller**: reads the request, calls validation and the service, sends the response
- **validation**: checks the request body and returns clean, typed data (or a `400` with field errors)
- **service**: business rules and parameterized SQL queries

---

## ⚙️ Setup Instructions

**Prerequisites:** Node.js 22.x or 24.x, and a PostgreSQL database (for example a free NeonDB project).

**1. Clone and install**

```bash
git clone https://github.com/quietwithsuborno/bootcamp-assignment-2-eventhive-api.git
cd bootcamp-assignment-2-eventhive-api
npm install
```

**2. Create the `.env` file**

Copy `.env.example` to `.env` and fill in your own values (see the table below).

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
| `npm run build` | Compiles TypeScript to JavaScript in `dist/` (with full strict type checking) |
| `npm start` | Runs the compiled server from `dist/server.js` |

### Deployment (Render)

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Environment variables:** `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` are set in the Render dashboard. `PORT` is provided by Render automatically.

---

## 🔑 Environment Variables

`.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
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

## 🔐 Authentication

- Log in to get a JWT. The token payload is `{ "id": <user id>, "role": "<role>" }`.
- Protected endpoints accept the token in either form:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Authorization: <JWT_TOKEN>`
- Missing, malformed, expired or invalid token → `401`. Valid token but wrong role → `403`.
- For endpoints with an `:id`, the resource is checked first (`404`), then ownership (`403`).

---

## 🌐 API Endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `POST` | `/auth/signup` | Public | ✅ Done |
| 2 | `POST` | `/auth/login` | Public | ✅ Done |
| 3 | `POST` | `/events` | Organizer | ✅ Done |
| 4 | `GET` | `/events` (optional `?search=`) | Public | ✅ Done |
| 5 | `GET` | `/events/:id` | Public | ✅ Done |
| 6 | `PATCH` | `/events/:id` | Event owner (organizer) | ✅ Done |
| 7 | `DELETE` | `/events/:id` | Event owner (organizer) | ✅ Done |
| 8 | `POST` | `/bookings` | Attendee or organizer | ✅ Done |
| 9 | `GET` | `/bookings` | Authenticated user | ✅ Done |
| 10 | `PATCH` | `/bookings/:id/cancel` | Booking owner | ✅ Done |

### 1. User Registration

`POST /api/v1/auth/signup` · Public

`role` is optional (defaults to `attendee`). Only `attendee` and `organizer` are accepted.

**Request body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**Success: `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `409` email already registered

### 2. User Login

`POST /api/v1/auth/login` · Public

**Request body**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success: `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Errors:** `400` validation failure · `401` invalid email or password (same message for both cases)

### 3. Create Event

`POST /api/v1/events` · Organizer only · `Authorization` header required

`organizer_id` is taken from the token, never from the body. `available_seats` starts equal to `total_seats`.

**Request body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**Success: `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

### 4. Get All Events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` · Public

`search` does a case-insensitive partial match (`ILIKE`) on `title` or `description`. Results are ordered by `created_at`, newest first.

**Success: `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

### 5. Get Single Event

`GET /api/v1/events/:id` · Public

**Success: `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` invalid id · `404` event not found

### 6. Update Event

`PATCH /api/v1/events/:id` · Event owner only · `Authorization` header required

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required). Only the fields sent are changed.

**Seat rule:** when `total_seats` changes, `available_seats = new total_seats − confirmed tickets sold`. If that would be negative, the request is rejected with `400`. Changing `price` does not affect existing bookings.

**Request body**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Success: `200 OK`**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

### 7. Delete Event

`DELETE /api/v1/events/:id` · Event owner only · `Authorization` header required

An event with any `confirmed` booking cannot be deleted (`400`). Remaining `cancelled` bookings are removed with the event (cascade delete).

**Success: `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Errors:** `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

### 8. Book Event Tickets

`POST /api/v1/bookings` · Attendee or organizer · `Authorization` header required

Runs in a database transaction with a row lock (`SELECT ... FOR UPDATE`), so two people cannot buy the same last seat. Checks in order: event exists (`404`) → not the caller's own event (`403`) → event date not passed (`400`) → enough seats (`400`). `total_price` is calculated in SQL as `price × tickets_booked`.

**Request body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Success: `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Errors:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

### 9. Get User Bookings

`GET /api/v1/bookings` · Any authenticated user · `Authorization` header required

Returns only the caller's bookings, newest first, with event details joined from the `events` table.

**Success: `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200` with `"data": []`.

**Errors:** `401` missing/invalid token

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` · Booking owner only · `Authorization` header required

Runs in a transaction: sets the status to `cancelled` and returns the tickets to the event's `available_seats`. Checks in order: booking exists (`404`) → belongs to the caller (`403`) → not already cancelled (`409`) → event not started (`400`).

**Success: `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Errors:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

## 🚨 Response Format

**Success**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Validation error (`400`)**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

**Other errors** (business rules, auth, not found)

```json
{
  "success": false,
  "message": "Insufficient available seats for this event"
}
```

A malformed JSON body returns `400`. Unexpected errors return `500` with a generic message. Stack traces and raw SQL errors are only logged on the server, never sent to the client.

| Code | Meaning |
| :--- | :--- |
| `200` | Successful `GET`, `PATCH`, `DELETE` |
| `201` | Resource created (`POST`) |
| `400` | Validation failure, invalid input, business rule broken |
| `401` | Missing, expired or invalid token |
| `403` | Wrong role, or not the owner of the resource |
| `404` | Resource not found |
| `409` | Duplicate email, or booking already cancelled |
| `500` | Unexpected server or database error |

---

## 🧪 Testing

All endpoints were tested with the VS Code **REST Client** extension:

- `requests.http`: every success and error case against the local server
- `live.http`: an end-to-end flow (login → create event → book → list bookings → cancel) against the live Render deployment

---

## 🗓️ Development Plan

| Day | Date | Focus | Status |
| :--- | :--- | :--- | :--- |
| Day 1 | Nov 29, 2026 | Project setup, environment config, database schema, error handling | ✅ Done |
| Day 2 | Nov 30 – Dec 01, 2026 | Authentication (signup, login, JWT, auth and role middleware), create and read events | ✅ Done |
| Day 3 | Dec 02, 2026 | Update and delete events, all booking endpoints (with transactions), deployment, documentation | ✅ Done |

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

### Day 2: Authentication and Reading Events (Nov 30 – Dec 01, 2026)

**What I built**

- Learned the layered module structure and built the auth module step by step: `auth.route.ts` → `auth.controller.ts` → `auth.validation.ts` → `auth.service.ts`, mounted at `/api/v1/auth`.
- **Signup:** checks for a duplicate email (`409`), hashes the password with bcrypt, inserts the user and returns it with `RETURNING` (listing columns one by one so the password hash is never returned). `role` defaults to `attendee`.
- **Login:** compares the password with `bcrypt.compare` and signs a JWT with `{ id, role }`. A wrong email and a wrong password return the same `401` message, so the API does not reveal which emails are registered.
- Added field-level validation errors: `AppError` now carries an optional `errors` array, and the error middleware includes it in the response.
- **Auth middleware:** `authenticate` reads the token (with or without `Bearer`), verifies it and attaches `{ id, role }` to `req.user`. `authorize(...roles)` returns `403` for the wrong role. Extended Express's `Request` type in `types/express.d.ts` so `req.user` compiles under strict mode.
- **Create Event**, **Get All Events** (with `ILIKE` search, newest first) and **Get Single Event** (with the organizer's `id`, `name` and `email`).
- Added `utils/parseId.ts` so an invalid `:id` such as `abc` returns `400` instead of a database error.
- Fixed `.gitignore` (it had trailing commas, so `node_modules` was being committed) and removed `node_modules` from the repository.

**What I learned**

- Why a project is split into route, controller and service: each file has one job, so the code is easier to read and debug.
- How SQL injection happens when user input is joined into SQL text, and how parameterized queries (`$1, $2`) send the SQL and the values separately.
- Hashing is one-way; bcrypt adds a random salt, so the same password gives a different hash each time.
- `.gitignore` only affects untracked files. A file that is already tracked must be removed with `git rm --cached`.
- How to read a server error: the `error:` line says what went wrong, and the first `at` line with my own file name says where.

### Day 3: Update, Delete, Bookings and Deployment (Dec 02, 2026)

**What I built**

- **Update Event:** only the fields in the body are updated. The `SET` part of the `UPDATE` is built dynamically from a whitelist of allowed columns, with every value still parameterized. When `total_seats` changes, `available_seats` is recalculated from the confirmed tickets sold, and the update is rejected if it would go below zero.
- **Delete Event:** blocked with `400` while the event has confirmed bookings.
- **Book Tickets** and **Cancel Booking** run inside database transactions (`BEGIN` / `COMMIT` / `ROLLBACK`) on a single client from the pool, with `SELECT ... FOR UPDATE` row locks. The seat change and the booking change either both happen or neither does, and two requests cannot book the same last seat.
- **Get My Bookings** uses a `JOIN` between `bookings` and `events` and reshapes each row into a nested `event` object.
- The error middleware now returns `400` for a malformed JSON body instead of `500`.
- Ran `npm run build` before deploying and fixed a strict type error (`req.params.id` is `string | string[]` in Express 5's types). Deployed to Render with NeonDB and tested the full flow on the live URL.

**What I learned**

- What a transaction is and why booking needs one: without it, a failure between the two queries could lose seats.
- Why `total_price` is calculated in SQL with `NUMERIC` instead of in JavaScript, where decimals like `0.1 * 3` are not exact.
- `tsx` runs code without type checking, but `tsc` checks everything, so running the build locally catches errors before deployment.
- Small mistakes that do not show a red line in the editor: using `!==` instead of `===`, and writing `${...}` inside double quotes instead of backticks.
- Endpoints with an `:id` must check that the resource exists (`404`) before checking ownership (`403`).

---

## 🎥 Technical Interview Video

_VIDEO_LINK_HERE_