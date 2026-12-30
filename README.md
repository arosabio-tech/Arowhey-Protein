# Arosa Biotech — E-Commerce Monorepo

Initial Phase 1 project setup and architecture for the Arosa Biotech e-commerce platform.

---

## Repository Structure

```text
arosa-biotech/
├── client/                 # Next.js (App Router, TypeScript, Tailwind CSS)
├── server/                 # Express.js (TypeScript, Mongoose, Zod)
├── docs/                   # Project & architecture documentation
│   ├── requirements.md
│   ├── architecture.md
│   ├── database-schema.md
│   └── api-contracts.md
├── README.md
└── .gitignore
```

---

## Technology Stack

- **Frontend (`client/`):** Next.js (App Router, `src/`, `@/*` alias), React, TypeScript (strict), Tailwind CSS, ESLint, Axios, Zustand, React Hook Form, Zod, Framer Motion, Lucide React
- **Backend (`server/`):** Node.js, Express.js, TypeScript (strict), MongoDB, Mongoose, Zod, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Cookie Parser, Express Rate Limit
- **Planned Integrations (Phase 2+):** Cloudinary, Razorpay, Shiprocket
- **Deployment Targets:** Vercel (Frontend), Dedicated Node.js host (Backend), MongoDB Atlas (Database)

---

## Prerequisites

- **Node.js** (LTS / v20+ recommended)
- **npm**
- **MongoDB** (MongoDB Atlas connection string or local MongoDB instance when connecting a database)

---

## Environment Setup

Copy the example environment files before running the applications with custom settings or secrets. Never commit `.env` or `.env.local` files.

### Frontend (`client/.env.example`)
```bash
cp client/.env.example client/.env.local
```

Variables:
- `NEXT_PUBLIC_API_URL` — Backend API base URL (default: `http://localhost:5000/api/v1`)
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` — *(Phase 2+)* Cloudinary cloud name
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` — *(Phase 2+)* Razorpay public key ID

### Backend (`server/.env.example`)
```bash
cp server/.env.example server/.env
```

Variables:
- `NODE_ENV` — `development`, `test`, or `production` (default: `development`)
- `PORT` — HTTP server port (default: `5000`)
- `MONGODB_URI` — Runtime MongoDB connection string (optional in `development` for health-check smoke tests; required in `production`)
- `TEST_MONGODB_URI` — Dedicated isolated MongoDB URI required when running server integration tests (`npm --prefix server test`); integration tests never fall back to `MONGODB_URI`
- `CORS_ORIGIN` — Allowed frontend origin(s), comma-separated (default: `http://localhost:3000`)
- `RATE_LIMIT_WINDOW_MS` — Rate-limit window in milliseconds (default: `900000`)
- `RATE_LIMIT_MAX` — Max requests per window per IP (default: `100`)
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` — JWT authentication settings (`JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` must be persistent, cryptographically random, min 32-char strings provisioned outside source control so sessions survive server restarts; required in `production`)
- `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` — Backend-only Brevo Transactional Email settings for 6-digit registration & password reset OTPs (required in production; never expose in Vercel/frontend env)
- `OTP_EXPIRY_MINUTES`, `OTP_RESEND_COOLDOWN_SECONDS`, `OTP_MAX_ATTEMPTS`, `OTP_HASH_SECRET` — OTP validity (default `5` min), cooldown (`60` s), max attempts (`5`), and dedicated persistent HMAC secret (`OTP_HASH_SECRET` should be provisioned persistently outside source control in client/production environments)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — *(Phase 2+)* Cloudinary credentials
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` — *(Phase 2+)* Razorpay credentials
- `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_WEBHOOK_TOKEN` — *(Phase 2+)* Shiprocket credentials

---

## Running the Applications

### 1. Install Dependencies

```bash
npm --prefix client install
npm --prefix server install
```

### 2. Frontend (`client/`) Commands

```bash
# Development server (http://localhost:3000)
npm --prefix client run dev

# Production build & start
npm --prefix client run build
npm --prefix client run start

# Code quality checks
npm --prefix client run lint
npm --prefix client run type-check
```

### 3. Backend (`server/`) Commands

```bash
# Development server with watch mode
npm --prefix server run dev

# Seed AROWHEY++ product & variants (idempotent; preserves client-managed SKUs, pricing, stock, images, and active status on repeat runs)
npm --prefix server run seed:products

# Compile TypeScript & run production build
npm --prefix server run build
npm --prefix server run start

# Code quality & test checks (integration suites require TEST_MONGODB_URI pointing to an isolated test DB)
npm --prefix server run lint
npm --prefix server run type-check
npm --prefix server test
```

### Health Check

Once the backend is running (using your configured `PORT`, e.g. `5055` in local `server/.env`):

```bash
curl http://localhost:5055/api/v1/health
```

---

## Storefront Routes (Phase 2.2)

- `/` — Homepage storefront
- `/shop` — Flagship AROWHEY++ product card view
- `/products/arowhey-sugar-free-whey-protein-powder` — Full product details, interactive flavour selector (`Chocolate`, `Kesar Elaichi`), nutrition tables, ingredients, preparation, and safety information

---

## Documentation

- [Project Requirements](docs/requirements.md)
- [System Architecture](docs/architecture.md)
- [Database Schema](docs/database-schema.md)
- [API Contracts](docs/api-contracts.md)
- [Product Catalog](docs/product-catalog.md)
