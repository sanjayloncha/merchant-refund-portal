# Merchant Refund Portal

A full stack web application that allows merchants to log in, view their transaction history, and raise refund requests on eligible transactions. Built as a production-level implementation with proper validation, lifecycle tracking, and a clean merchant-facing UI.

---

## Live URLs

| Service | URL |
|--------|-----|
| Frontend | https://merchant-refund-manager.netlify.app |
| Backend API | https://merchant-refund-portal-backend.onrender.com |

---

## Test Credentials

| Merchant | Email | Password |
|---------|-------|----------|
| TechStore Pro | merchant1@test.com | Test@1234 |
| Fashion Hub | merchant2@test.com | Test@1234 |
| Food Express | merchant3@test.com | Test@1234 |

---

## Tech Stack

### Frontend — Next.js (App Router) + TypeScript
Next.js was chosen over plain React for several reasons. The App Router provides a clean file-based routing system that maps directly to the portal's pages. Server-side rendering improves initial load performance. Vercel/Netlify deployment is seamless with zero configuration. The project uses TypeScript throughout with no implicit `any` types.

UI is built with **shadcn/ui** and **Tailwind CSS**. shadcn was chosen because it provides accessible, unstyled-by-default components that can be customized without fighting a design system. The result is a clean, professional UI without unnecessary bloat.

### Backend — NestJS + TypeScript
NestJS was specified in the assignment requirements. It provides a structured, opinionated architecture (modules, controllers, services) that keeps the codebase scalable and easy to navigate. TypeScript is used throughout. The modular structure means each feature (auth, transactions, refunds) is fully self-contained.

### Database — MongoDB Atlas
MongoDB Atlas free tier (M0) is used. The document model works naturally for this use case — transactions with embedded-style timeline events, flexible status tracking, and merchant-scoped queries. Atlas provides cloud hosting with no local setup required.

---

## Project Structure

```
merchant-refund-portal/
├── backend/                   # NestJS API
│   ├── src/
│   │   ├── auth/              # JWT authentication
│   │   ├── merchants/         # Merchant schema
│   │   ├── transactions/      # Transaction CRUD + filters
│   │   ├── refunds/           # Refund creation + eligibility
│   │   ├── common/            # Response interceptor
│   │   └── seed.ts            # Database seeding script
│   └── .env.example
└── frontend/                  # Next.js app
    ├── src/
    │   ├── app/
    │   │   ├── login/         # Login page
    │   │   └── dashboard/
    │   │       └── transactions/  # Transaction list + detail
    │   ├── components/
    │   │   ├── transactions/  # Table, Filters, Detail modal
    │   │   └── refunds/       # Refund form
    │   ├── hooks/             # useAuth hook
    │   ├── lib/               # Axios instance, auth helpers
    │   └── types/             # Shared TypeScript types
    └── .env.example
```

---

## Features

### Authentication
- JWT-based login with email and password
- Tokens stored in localStorage and attached to every API request via Axios interceptor
- All routes except `/login` are protected — unauthenticated users are redirected automatically
- Session persists across page refreshes
- Logout clears token and redirects to login
- Incorrect credentials return a generic "Invalid email or password" message intentionally — revealing which field failed would expose which emails are registered (security best practice)

### Transaction List
- Paginated table with 10 transactions per page
- Server-side filters: date range, status, search by Transaction ID
- All filters and page number persist in the URL query string — pages are shareable and bookmarkable
- Loading skeleton shown during fetch
- Empty state shown when no results match

### Transaction Detail
- Opens in a modal on row click
- Displays all transaction fields
- Status Timeline shows the full history of status changes chronologically (Initiated → Processing → Successful/Failed/Refunded)
- If refund-eligible, shows a Raise Refund button
- If not eligible, shows a clear reason why

### Refund Flow
The backend enforces all eligibility rules strictly and independently of the frontend:

1. Only `Successful` transactions can be refunded
2. A transaction can only be refunded once — duplicate refunds are blocked at both application and database level (`unique` index on `transactionId` in the Refund collection)
3. Refund must be raised within 30 days of the transaction date
4. Refund amount cannot exceed the original transaction amount
5. Partial refunds are supported

Each rule returns a specific, descriptive error message — no generic errors.

The UI adds a confirmation step before submitting — the merchant must review the refund details and confirm before it is processed.

---

## Database Indexes

Indexes were added on fields that are queried or filtered in the application.

| Collection | Index | Reason |
|-----------|-------|--------|
| Transaction | `{ merchantId: 1, transactionDate: -1 }` | Every transaction query is scoped to a merchant and sorted by date — this compound index covers both in a single scan |
| Transaction | `{ transactionId: 1 }` (unique) | Search by Transaction ID filter requires fast lookup on this field |
| Transaction | `{ status: 1 }` | Status filter is applied frequently across large datasets |
| TransactionEvent | `{ transactionId: 1, timestamp: 1 }` | Timeline events are always fetched by transaction and sorted chronologically |
| Refund | `{ transactionId: 1 }` (unique) | Enforces one refund per transaction at the database level and enables fast duplicate check |
| Refund | `{ merchantId: 1 }` | Scopes refund queries to the authenticated merchant |

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/login` | No | Login and receive JWT token |
| GET | `/transactions` | Yes | List transactions with filters and pagination |
| GET | `/transactions/:id` | Yes | Get single transaction with timeline |
| POST | `/refunds` | Yes | Raise a refund request |

All responses follow a consistent structure:
```json
{
  "success": true,
  "data": { ... }
}
```

Errors return appropriate HTTP status codes (400, 401, 404) with descriptive messages — never a generic 500.

---

## Local Setup

### Prerequisites
- Node.js v20+
- MongoDB Atlas account (or use the hosted connection string)

### Backend

```bash
cd backend
npm install
```

Create a `.env` file based on `.env.example`:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRY=7d
PORT=3001
```

Seed the database:
```bash
npm run seed
```

Start the server:
```bash
npm run start:dev
```

Backend runs on `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
```

Create a `.env.local` file based on `.env.example`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Start the app:
```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

---

## Seeded Data

The seed script (`backend/src/seed.ts`) creates:
- 3 merchant accounts with hashed passwords
- 600 transactions distributed across all merchants with varied statuses (Successful, Failed, Pending, Refunded) and dates spanning the last 60 days
- Timeline events for every transaction showing the full status progression

To reseed at any time:
```bash
cd backend
npm run seed
```

Note: The seed script clears existing data before inserting.

---

## Deployment

| Service | Platform |
|---------|----------|
| Frontend | Netlify |
| Backend | Render (Free tier) |
| Database | MongoDB Atlas (M0 free tier) |

**Note on Render free tier:** The backend may take 30-50 seconds to respond on the first request after a period of inactivity due to cold starts on the free plan. Subsequent requests are fast.