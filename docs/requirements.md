# Arosa Biotech — Project Requirements

## 1. Project Overview

Arosa Biotech is a full-stack e-commerce web application organized as a monorepo with separate frontend (`client/`) and backend (`server/`) applications.

This document captures the confirmed technical requirements and delivery phases. Product catalog data, brand copy, pricing, and business rules are intentionally omitted until provided by the client.

---

## 2. Confirmed Technology Stack

### Frontend (`client/`)
- **Framework:** Next.js (App Router, `src/` directory, `@/*` import alias)
- **UI Library:** React
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **State Management:** Zustand
- **Forms & Validation:** React Hook Form, Zod
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Linting:** ESLint

### Backend (`server/`)
- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript (strict mode)
- **Database & ODM:** MongoDB, Mongoose
- **Validation:** Zod
- **Authentication (Planned Phase 2+):** JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`
- **Security & Middleware:** Helmet, CORS, Express Rate Limit
- **API Versioning:** `/api/v1`

### External Integrations (Planned Phase 2+)
- **Media Storage:** Cloudinary (product images)
- **Payments:** Razorpay (orders & webhook verification)
- **Shipping:** Shiprocket (order fulfillment & tracking webhooks)

### Deployment Targets
- **Frontend:** Vercel
- **Backend:** Dedicated Node.js hosting
- **Database:** MongoDB Atlas

---

## 3. Phased Delivery Scope

### Phase 1: Initial Project Setup & Architecture (Current)
- Monorepo directory structure (`client/`, `server/`, `docs/`, `README.md`, `.gitignore`)
- Next.js frontend scaffold with confirmed dependencies, lint, type-check, and build verification
- Express.js + TypeScript backend scaffold with modular folder layout (`config/`, `models/`, `controllers/`, `services/`, `routes/`, `middleware/`, `validators/`, `utils/`, `webhooks/`)
- Environment configuration templates (`.env.example` for both apps; no secrets committed)
- MongoDB connection module with graceful startup/shutdown handling
- Security baseline (Helmet, CORS, rate limiting)
- Centralized error handling and `/api/v1/health` health-check endpoint
- Architecture, database schema, and API contract documentation

### Phase 2–3.2 Implemented Scope
- Single flagship product catalog (`AROWHEY++ Sugar-Free Whey Protein Powder`) with `Chocolate` and `Kesar Elaichi` flavour variants
- Storefront UI (`/`, `/shop`, `/products/[slug]`, `/cart`) with centralized 4-colour theme (`#43C6D4`, `#02215C`, `#37445C`, `#E3F6FF`)
- Persistent localStorage shopping cart (`arowhey_cart_v1`) reconciled against backend pricing and availability
- Mandatory Email + Password customer authentication (`/register`, `/login`, `/forgot-password`, `/reset-password`) backed by `bcryptjs` and JWT HTTP-only cookies
- Role separation (`customer` vs `admin`/`staff`) and CSRF origin guards on state-changing endpoints
- Customer delivery address management (`/api/v1/addresses`) with Indian PIN/mobile validation and strict ownership isolation
- Protected `/checkout` route (unauthenticated users redirect to `/login?next=/checkout` without losing cart items) and authoritative server-side validation (`POST /api/v1/checkout/validate`)
- Email delivery provider boundary (`EMAIL_PROVIDER`/`EMAIL_FROM`) and Shiprocket serviceability placeholder

### Remaining Phases (Pending Approval)
- Razorpay payment integration, order creation, and payment webhook processing
- Live Shiprocket serviceability, courier rates, and shipment webhook processing
- Cloudinary media upload integration and confirmed variant packaging assets/SKUs/prices
- Admin management dashboard and end-to-end deployment configuration

---

## 4. Non-Functional Requirements

- **Type Safety:** Strict TypeScript configuration across both `client/` and `server/`.
- **Validation:** Runtime validation of environment variables and request payloads using Zod.
- **Security:** HTTP security headers via Helmet, explicit CORS origin configuration, rate limiting on API routes, and zero committed credentials.
- **Maintainability:** Clear separation of concerns between routes, controllers, services, models, validators, and webhooks.
