# EventHive API

EventHive is a REST API for community events and ticket reservations. It supports attendee and organizer accounts, event discovery, seat inventory, booking history, and booking cancellation.

## Live deployment

https://b8a2-sayed.vercel.app/

## Features

- Account registration and login with bcrypt password hashing
- JWT authentication and role-based access control
- Public event listing, search, and event details
- Organizer-only event creation, updates, and deletion
- Ticket booking with seat availability and price checks
- User-specific booking history and cancellation
- PostgreSQL access through parameterized queries with `pg`
- Request validation with Zod

## Technology

- Node.js 22.x or 24.x
- TypeScript with strict mode
- Express 5
- PostgreSQL
- `pg`, `bcryptjs`, `jsonwebtoken`, and Zod

## Project layout

```text
src/
  app.ts
  server.ts
  config/
    db.ts
    env.ts
  middleware/
    auth.ts
    error.middleware.ts
    validateRequestBody.ts
  modules/
    auth/
    event/
    booking/
  types/
  utils/
```

Each feature module contains its routes, controller, service, and validation schema. Database queries use the `pg` connection pool directly; a separate repository layer is not used.

## Requirements

- Node.js 22.x or 24.x
- npm
- A PostgreSQL database

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME
   JWT_SECRET=replace-with-a-long-random-secret
   PORT=3000
   ```

   Keep real credentials out of source control. The `.env` file is ignored by Git.

3. Start the development server:

   ```bash
   npm run dev
   ```

   The API base URL is `http://localhost:3000/api/v1` when `PORT=3000`. The root path (`/`) returns a simple health message.

On startup, the server creates the `users`, `events`, and `bookings` tables if they do not already exist. `CREATE TABLE IF NOT EXISTS` does not update an existing table when its schema changes, so schema changes to an existing database need to be applied separately.

## Build and start

```bash
npm run build
npm start
```

The build uses `tsup` and writes output to `dist/`. The start script runs `dist/server.js`.

## Authentication

Register or log in to receive a JWT. Send it on protected routes using either supported header format:

```http
Authorization: Bearer <JWT_TOKEN>
```

or:

```http
Authorization: <JWT_TOKEN>
```

Available roles are `attendee` and `organizer`. Event creation, update, and deletion require an organizer. Both roles can book tickets and view or cancel their own bookings. Organizers cannot book their own events.

The token lifetime is currently set to seven days in the login service.

## API reference

All request and response bodies use JSON. For requests with a body, send `Content-Type: application/json`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/signup` | Public | Register a user |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive a JWT |
| `POST` | `/api/v1/events` | Organizer | Create an event |
| `GET` | `/api/v1/events` | Public | List events; optionally search |
| `GET` | `/api/v1/events/:id` | Public | Get an event and its organizer |
| `PATCH` | `/api/v1/events/:id` | Event owner (organizer) | Update an event |
| `DELETE` | `/api/v1/events/:id` | Event owner (organizer) | Delete an event |
| `POST` | `/api/v1/bookings` | Attendee or organizer | Book event tickets |
| `GET` | `/api/v1/bookings` | Authenticated user | List the caller's bookings |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking owner | Cancel a booking |

### 1. Register

`POST /api/v1/auth/signup`

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Allowed roles are `attendee` and `organizer`.

Success: `201 Created`. The response contains the new user's `id`, `name`, `email`, `role`, `created_at`, and `updated_at`. The password is never returned.

### 2. Log in

`POST /api/v1/auth/login`

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

Success: `200 OK`, with a `token` and user details (`id`, `name`, `email`, and `role`). Invalid credentials return `401 Unauthorized`.

### 3. Create an event

`POST /api/v1/events`  
Access: organizer

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Patterns for modular TypeScript applications.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

The organizer ID is taken from the authenticated user, not from the request body. `available_seats` is initialized to `total_seats`. Success: `201 Created`.

### 4. List and search events

`GET /api/v1/events`

Optional query parameter:

```text
GET /api/v1/events?search=TypeScript
```

Search is a case-insensitive partial match against the event title or description. Without `search`, all events are returned, newest first. An empty result is returned as `data: []`. Success: `200 OK`.

### 5. Get one event

`GET /api/v1/events/:id`

Success: `200 OK`. The event includes an `organizer` object with the organizer's `id`, `name`, and `email`. An invalid ID returns `400 Bad Request`; an unknown event returns `404 Not Found`.

### 6. Update an event

`PATCH /api/v1/events/:id`  
Access: the organizer who created the event

Provide at least one of these fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, or `price`.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Only provided fields are updated. When `total_seats` changes, `available_seats` is recalculated from the number of confirmed tickets already booked. The update is rejected if the new capacity is below the number of tickets sold. Changing the event price does not change existing bookings. Success: `200 OK`.

### 7. Delete an event

`DELETE /api/v1/events/:id`  
Access: the organizer who created the event

An event with confirmed bookings cannot be deleted. Cancelled bookings are removed when their event is deleted.

Success: `200 OK`, with `"data": null`.

### 8. Book tickets

`POST /api/v1/bookings`  
Access: attendee or organizer

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The event must exist, must not have passed, and must have enough available seats. Organizers cannot book their own events. The total price is calculated from the event price and ticket count. Success: `201 Created`.

### 9. List your bookings

`GET /api/v1/bookings`  
Access: any authenticated user

Returns only the authenticated user's bookings, newest first. Each booking includes an `event` object with its `id`, `title`, `date`, and `location`. An empty result is returned as `data: []`. Success: `200 OK`.

### 10. Cancel a booking

`PATCH /api/v1/bookings/:id/cancel`  
Access: the attendee who owns the booking

No request body is required. A booking cannot be cancelled if it is already cancelled or its event has started. On cancellation, the booking status changes to `cancelled` and its seats are returned to the event. Success: `200 OK`.

## Response format

Successful responses use this envelope:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error responses use this envelope; validation errors may include `errors`:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

Common status codes:

| Status | Meaning |
|---|---|
| `200` | Successful read, update, deletion, or cancellation |
| `201` | Resource created |
| `400` | Invalid input or business rule rejected |
| `401` | Missing, expired, or invalid JWT |
| `403` | Authenticated user lacks the required role or ownership |
| `404` | Requested resource not found |
| `409` | Duplicate email or conflicting booking state |
| `500` | Unexpected server or database error |

Requests that do not match a registered route return `404 Not Found`:

```json
{
  "success": false,
  "message": "Route not found"
}
```

## Database

The application uses three PostgreSQL tables:

- `users`: account details, hashed password, and role
- `events`: event details, organizer, capacity, available seats, and price
- `bookings`: attendee, event, tickets booked, total price, and status

The schema includes primary and foreign keys, unique email addresses, role/status checks, and seat/price constraints. Money values are stored as `NUMERIC(10,2)`.

## Vercel deployment

The repository includes a `vercel.json` that routes requests to `dist/server.js`. Before deploying, configure `DATABASE_URL`, `JWT_SECRET`, and `PORT` in the Vercel project settings, and ensure the hosted PostgreSQL database is reachable from the deployment.

Important: `dist/` is ignored by Git, while the current Vercel configuration points to `dist/server.js`. Make sure the deployment generates that build output before Vercel tries to use it; otherwise the configured entry point may be missing. Review the [Vercel Express deployment guide](https://vercel.com/docs/frameworks/backend/express) and verify a preview deployment before promoting it.

## Current development notes

- `npm test` is a placeholder; automated tests have not been configured.
- Booking seat changes and booking inserts/updates use multiple database calls without a transaction. This is a concurrency limitation: simultaneous requests or a failure between calls can leave seat counts and bookings out of sync.
- `JWT_EXPIRES_IN` is not currently read from the environment; token lifetime is hard-coded to seven days.
