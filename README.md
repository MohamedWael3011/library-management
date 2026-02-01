# Library Management System

NestJS API for managing books, borrowers, and borrowing. Uses JWT auth, role-based access (ADMIN, LIBRARIAN, BORROWER), rate limiting, and report export (CSV/XLSX).

## Prerequisites

- Node.js (v18+)
- PostgreSQL
- npm

## Setup

1. Clone the repo and install dependencies:

```bash
npm install
```

2. Copy the example env file and set your values:

```bash
cp .env.example .env
```

Edit `.env` and set `DATABASE_URL`, `JWT_SECRET`, and optionally `PORT` and `SWAGGER_URL_PASSWORD` (basic auth for Swagger docs).

3. Generate the Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

4. Seed the database (creates staff users and sample books):

```bash
npm run prisma:seed
```

## Run

```bash
npm run start:dev
```

The API runs at `http://localhost:4000` (or the value of `PORT` in `.env`).

## Database schema

![Entity-relationship diagram](erd.svg)

PostgreSQL. Tables and main columns:

**User** (staff accounts, used for login)
- `id` (cuid, PK)
- `email` (unique)
- `password_hash`
- `role` (enum: ADMIN, LIBRARIAN, BORROWER)
- `created_at`, `updated_at`

**Book**
- `id` (cuid, PK)
- `title`, `author`, `isbn` (unique)
- `available_quantity`, `shelf_location`
- `created_at`, `updated_at`
- Indexes: title, author

**Borrower**
- `id` (cuid, PK)
- `name`, `email` (unique)
- `created_at`, `updated_at`
- Index: name

**BorrowRecord**
- `id` (cuid, PK)
- `book_id` (FK -> Book.id, Restrict)
- `borrower_id` (FK -> Borrower.id, Restrict)
- `borrowed_at`, `due_date`, `returned_at` (nullable)
- `created_at`, `updated_at`
- Indexes: book_id, borrower_id, (returned_at, due_date)

**Why these indexes**
- **Book (title, author):** Search and filter books by title or author (e.g. `GET /books/search?title=...&author=...`). ISBN is already unique so it has its own index.
- **Borrower (name):** List borrowers ordered by name and filter by name; avoids full table scans.
- **BorrowRecord (book_id, borrower_id):** Lookups by book or by borrower (e.g. current loans for a borrower, records for a book). Foreign keys are used in joins and in these queries.
- **BorrowRecord (returned_at, due_date):** Overdue report: rows where `returned_at` is null and `due_date` is in the past. The composite index supports that filter and sort efficiently.

Relations: Book and Borrower each have many BorrowRecords. User is standalone (no link to Borrower as it represents staff).

## Seed and Auth

The seed script creates two staff users and sample books:

- **Admin:** `admin@library.com` / `Admin123!`
- **Librarian:** `librarian@library.com` / `Librarian123!`

Staff accounts are only created via seed. They cannot register through the API for security. In practice you log in with these seeded credentials.

There is a **register** endpoint that creates a user with the "borrower" role. It is a dummy endpoint to demonstrate how auth (login + JWT) works. It is not used in the real flow; staff use the seeded values above.

## API Base URL and Auth

All API routes are under:

```
/api/v1
```

Send the JWT in the request header:

```
Authorization: Bearer <access_token>
```

## API Endpoints


Swagger docs (with basic auth): `http://localhost:4000/api/v1/docs`  
Default Swagger login: `admin` / `admin` (or set `SWAGGER_URL_PASSWORD` in `.env`).

---

### Auth (no JWT required)

**POST /api/v1/auth/register**

Dummy endpoint for demo. Creates a user with role BORROWER and returns a JWT.

Request body:

| Field    | Type   | Required |
| -------- | ------ | -------- |
| email    | string | yes      |
| password | string | yes (min 6) |

Response: `201`

```json
{ "access_token": "eyJhbGc..." }
```

**POST /api/v1/auth/login**

Request body:

| Field    | Type   | Required |
| -------- | ------ | -------- |
| email    | string | yes      |
| password | string | yes      |

Response: `200`

```json
{ "access_token": "eyJhbGc..." }
```

---

### Books (JWT required; roles vary per endpoint)

**POST /api/v1/books** (ADMIN, LIBRARIAN)

Request body:

| Field             | Type   | Required |
| ----------------- | ------ | -------- |
| title             | string | yes      |
| author            | string | yes      |
| isbn              | string | yes (valid ISBN) |
| availableQuantity | number | yes (>= 0) |
| shelfLocation     | string | yes (e.g. A1, B12) |

Response: `201`  
Body: book object with `id`, `title`, `author`, `isbn`, `availableQuantity`, `shelfLocation`, `createdAt`, `updatedAt`.

**GET /api/v1/books**  
**GET /api/v1/books/search**

Query (optional): `title`, `author`, `isbn`, `page`, `limit` (pagination).

Response: `200`  
Body: `{ "items": [...], "total": number, "page": number, "limit": number, "totalPages": number }`.

**GET /api/v1/books/:id**

Response: `200`  
Body: single book object.

**PATCH /api/v1/books/:id** (ADMIN, LIBRARIAN)

Request body: same fields as create, all optional.

Response: `200`  
Body: updated book object.

**DELETE /api/v1/books/:id** (ADMIN, LIBRARIAN)

Response: `200`  
Body: deleted book object.

---

### Borrowers (JWT required; ADMIN, LIBRARIAN)

**POST /api/v1/borrowers**

Request body:

| Field | Type   | Required |
| ----- | ------ | -------- |
| name  | string | yes      |
| email | string | yes (valid email) |

Response: `201`  
Body: borrower object with `id`, `name`, `email`, `registeredAt`, `createdAt`, `updatedAt`.

**GET /api/v1/borrowers**

Query: `page`, `limit` (optional, pagination).

Response: `200`  
Body: `{ "items": [...], "total": number, "page": number, "limit": number, "totalPages": number }`.

**GET /api/v1/borrowers/:id**

Response: `200`  
Body: single borrower object.

**PATCH /api/v1/borrowers/:id**

Request body: `name`, `email` (optional).

Response: `200`  
Body: updated borrower object.

**DELETE /api/v1/borrowers/:id**

Response: `200`  
Body: deleted borrower object.

---

### Borrowing (JWT required)

**POST /api/v1/borrowing/checkout** (ADMIN, LIBRARIAN)

Request body:

| Field     | Type   | Required |
| --------- | ------ | -------- |
| bookId    | string | yes      |
| borrowerId| string | yes      |
| dueDate   | string | yes (ISO date, e.g. 2026-02-15) |

Response: `201`  
Body: created borrow record (id, bookId, borrowerId, borrowedAt, dueDate, etc.).

**POST /api/v1/borrowing/return** (ADMIN, LIBRARIAN)

Request body:

| Field   | Type   | Required |
| ------- | ------ | -------- |
| recordId| string | yes      |

Response: `200`  
Body: updated borrow record with `returnedAt` set.

**GET /api/v1/borrowing/current/:borrowerId**

Query: `page`, `limit` (optional).

Response: `200`  
Body: paginated list of current (not yet returned) borrow records for that borrower.

**GET /api/v1/borrowing/overdue** (ADMIN, LIBRARIAN)

Query: `page`, `limit` (optional).

Response: `200`  
Body: paginated list of overdue borrow records (due date passed, not returned).

---

### Reports (JWT required; ADMIN only)

**GET /api/v1/reports/analytics**

Query:

| Field | Type   | Required |
| ----- | ------ | -------- |
| from  | string | yes (ISO date) |
| to    | string | yes (ISO date) |

Response: `200`  
Body: analytics summary (e.g. checkouts, returns, overdue count, top books, top borrowers).

**GET /api/v1/reports/export**

Query: `from`, `to` (required, ISO dates), `format` (optional: `csv` or `xlsx`, default `csv`).

Response: `200`  
Body: file download (CSV or XLSX) of borrowing data for the date range.

---
