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

### Phase 2+: Storefront & Core E-Commerce Features (Pending Approval)
- Storefront UI and product catalog browsing (pending client product data)
- User authentication & session management (JWT + HTTP-only cookies)
- Shopping cart and checkout flows
- Razorpay payment integration and webhook processing
- Shiprocket shipping integration and webhook processing
- Cloudinary media upload integration
- Admin management features
- End-to-end testing and deployment configuration

---

## 4. Non-Functional Requirements

- **Type Safety:** Strict TypeScript configuration across both `client/` and `server/`.
- **Validation:** Runtime validation of environment variables and request payloads using Zod.
- **Security:** HTTP security headers via Helmet, explicit CORS origin configuration, rate limiting on API routes, and zero committed credentials.
- **Maintainability:** Clear separation of concerns between routes, controllers, services, models, validators, and webhooks.
