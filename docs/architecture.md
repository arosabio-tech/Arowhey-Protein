# Arosa Biotech — System Architecture

## 1. Monorepo Structure

```text
arosa-biotech/
├── client/                 # Next.js (App Router, TypeScript, Tailwind CSS)
├── server/                 # Express.js (TypeScript, Mongoose, Zod)
├── docs/                   # Project & architecture documentation
│   ├── requirements.md
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-contracts.md
│   └── product-catalog.md
├── README.md
└── .gitignore
```

---

## 2. High-Level System Topology

```text
[ Browser / Client ]
        │
        ▼
[ Next.js Frontend (Vercel) ]
        │  HTTPS / JSON (Axios -> NEXT_PUBLIC_API_URL)
        ▼
[ Express.js API /api/v1 (Dedicated Node.js Host) ]
   ├──► [ MongoDB Atlas / Local MongoDB (Mongoose) ]
   ├──► [ Cloudinary (Media — Phase 2.3+) ]
   ├──► [ Razorpay (Payments & Webhooks — Later Phase) ]
   └──► [ Shiprocket (Shipping & Webhooks — Later Phase) ]
```

---

## 3. Frontend Architecture (`client/`) — Phase 2.2

### Route Structure (`client/src/app/`)
| Route | Purpose |
|---|---|
| `/` | Homepage storefront: announcement bar, hero, product introduction, benefits, features, Why AROWHEY++, nutritional highlights & full table, flavour introduction, preparation steps, manufacturer & safety info |
| `/shop` | Single flagship product card view (`AROWHEY++ Sugar-Free Whey Protein Powder`) with MRP/pricing status, flavour availability badges, and detail link |
| `/products/[slug]` | Product details page with image gallery, interactive flavour selector (`Chocolate`, `Kesar Elaichi`), Add to Cart controls, variant specs (SKU, net weight, packaging, availability), nutrition tables, ingredients, preparation, storage, safety, and FSSAI/manufacturer details |
| `/cart` | Persistent shopping cart page reconciling `localStorage` items against authoritative backend catalog data, quantity controls, item removal/clear, empty state, and gated checkout action |
| `/login` | Customer email/password sign-in page with safe `?next=` redirect support and link to registration / password recovery |
| `/register` | Customer registration page (full name, email, 10-digit Indian mobile number, password policy + confirmation) |
| `/forgot-password` | Password recovery request page calling the backend reset boundary without exposing tokens |
| `/reset-password` | Token-based password reset page updating the customer password |
| `/checkout` | Protected checkout page redirecting unauthenticated visitors to `/login?next=/checkout` while preserving cart items; includes customer details summary, Indian address CRUD, server-side checkout validation (`POST /api/v1/checkout/validate`), Shiprocket shipping placeholder, and Razorpay payment placeholder |
| `/admin/login` | Admin & staff email/password sign-in page backed by `/api/v1/auth/admin/login` (rejects customer roles) |
| `/admin` | Protected admin workspace shell (`AdminShell`: desktop persistent / tablet collapsible / mobile drawer sidebar, top header with profile + logout) and Phase 1 Dashboard overview (`GET /api/v1/admin/dashboard`) |

### Component & Module Structure (`client/src/`)
| Directory | Contents |
|---|---|
| `types/` | `product.ts` (API contracts), `cart.ts` (`CartItem`, `ReconciledCartItem`, `CartSummary`, `AddToCartResult`), `auth.ts` (`AuthUser`, `CustomerAddress`, `CheckoutValidationSummary`, `AdminDashboardOverview`) |
| `lib/` | `env.ts`, `apiClient.ts` (`withCredentials: true`), `formatters.ts`, `mediaSlots.ts`, `cartUtils.ts`, `authValidation.ts`, `zodForm.ts` |
| `services/` | `productService.ts`, `authService.ts`, `adminService.ts`, `addressService.ts`, `checkoutService.ts` |
| `stores/` | `productStore.ts`, `cartStore.ts` (`localStorage` key `arowhey_cart_v1`), `authStore.ts` (deduplicated customer `/auth/me` + admin `/admin/session` & `/auth/admin/refresh` state), `checkoutStore.ts` (customer addresses & authoritative checkout validation state) |
| `hooks/` | `useProducts.ts`, `useCart.ts`, `useAuth.ts` (`useAuthSession`, `useAdminAuthSession`) |
| `components/ui/` | Design-system primitives: `Container`, `Button` / `ButtonLink`, `Badge`, `SectionHeading`, `LoadingState`, `ErrorState`, `EmptyState` |
| `components/layout/` | `AnnouncementBar`, `Header` (`HeaderAuthControl`, `MobileAuthLinks`, live cart count badge, mobile menu), `Footer` |
| `components/home/` | `HeroSection`, `NutritionalHighlightsStrip`, `BenefitsSplitSection`, `FormulationSection`, `PreparationShowcase`, `FlavourShowcase`, `NutritionSpotlightSection`, `IngredientsQualitySection`, `FaqSection`, `HomeStorefrontView` |
| `components/shop/` | `ShopView` |
| `components/cart/` | `CartView`, `CartItemRow`, `CartSummaryPanel`, `CheckoutPlaceholderView` |
| `components/auth/` | `AuthShell`, `LoginView`, `RegisterView`, `ForgotPasswordView`, `ResetPasswordView` |
| `components/admin/` | `AdminLoginView`, `AdminShell`, `AdminDashboardView`, `adminNavigation.ts` |
| `components/checkout/` | `AddressSection` (select/add/edit/delete Indian addresses), `CheckoutView` (protected route guard + server validation summary) |
| `components/product/` | `ProductCard`, `ProductDetailView`, `ProductGallery`, `FlavourSelector`, `AddToCartControls`, `PriceDisplay`, `FeatureCards`, `BenefitsSection`, `NutritionTable`, `IngredientsSection`, `PreparationSteps`, `SafetyInformation` |

### API Integration & State Strategy
- **Base URL:** Configured via `NEXT_PUBLIC_API_URL` (e.g., `http://localhost:5055/api/v1` in `client/.env.local`).
- **Deduplication & Caching:** `useProductStore` maintains in-flight promise maps (`inFlightProductsRequests`, `inFlightProductBySlugRequests`, `inFlightVariantsRequests`) and caches resolved product/variant data so React StrictMode double-mounts or sibling components never emit duplicate API calls.
- **No Hardcoded API Data:** All product copy, features, benefits, nutrition tables, ingredients, preparation steps, manufacturer details, and variants are rendered dynamically from backend responses, with explicit loading, empty, and error/retry states.
- **Design System:** Neutral editorial tokens (`--bg-canvas`, `--bg-surface`, `--bg-subtle`, `--text-primary`, `--border-subtle`, typography scale, radius, and shadows in `client/src/app/globals.css`). No official brand colour, logo emblem, or product packaging photography is invented; image slots are prepared for future Cloudinary URLs (`next.config.ts` `images.remotePatterns`).

### Pending Assets & Business Information
- Official AROWHEY++ brand colour palette and logo vector/image assets
- Product packaging & flavour photography (front/back pack, sachets, Chocolate, Kesar Elaichi, label shots)
- Confirmed SKUs, selling/discounted prices, and opening stock quantities for both variants

---

## 4. Backend Architecture (`server/`)

The backend follows a modular layered architecture under `server/src/`:

| Directory | Responsibility |
|---|---|
| `config/` | Zod-validated environment configuration (`env.ts`) and MongoDB/Mongoose connection (`database.ts`) |
| `models/` | Mongoose schemas (`Product`, `ProductVariant`, `User`, `OtpVerification`, `Address`) and indexes |
| `controllers/` | HTTP request/response orchestration (`health.controller.ts`, `product.controller.ts`, `auth.controller.ts`, `admin.controller.ts`, `address.controller.ts`, `checkout.controller.ts`) |
| `services/` | Domain business logic (`health.service.ts`, `product.service.ts`, `auth.service.ts`, `admin.service.ts`, `otp.service.ts`, `address.service.ts`, `checkout.service.ts`, `email.service.ts`, `shipping.service.ts`) |
| `routes/` | Express routers mounted under `/api/v1` (`health`, `products`, `auth`, `admin`, `addresses`, `checkout`) |
| `middleware/` | Centralized `errorHandler`, `notFoundHandler`, `rateLimiter` (`apiRateLimiter`, `authRateLimiter`, `otpEmailRateLimiter`), `validateRequest`, `auth.ts` (`authenticate`, `requireRole`, `csrfOriginGuard`) |
| `validators/` | Zod schemas for validating auth, OTP, address, checkout, and product requests |
| `utils/` | Shared helpers (`ApiError`, `ApiResponse`, `asyncHandler`, `auth.ts` for bcrypt + JWT + HTTP-only cookies + OTP HMAC helpers) |
| `templates/` | Transactional HTML & plain-text email templates (`otpEmails.ts`) |
| `seeds/` | Idempotent AROWHEY++ product & variant seed script (`seedProducts.ts`; preserves client-managed operational fields via `$setOnInsert`) |
| `webhooks/` | Reserved for Razorpay and Shiprocket webhooks in later phases |

### Production, Test Isolation & Email OTP Environment Configuration

- **Local Development (`server/.env` & `client/.env.local`):**
  - `server/.env` configures `MONGODB_URI`, optional `TEST_MONGODB_URI` (isolated test database for `npm test`; never falls back to `MONGODB_URI`), `CORS_ORIGIN`, persistent `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` (min 32 chars; omitting them in non-production falls back to ephemeral per-process secrets that invalidate sessions on restart), `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` (`AROWHEY++`), `OTP_EXPIRY_MINUTES` (`5`), `OTP_RESEND_COOLDOWN_SECONDS` (`60`), `OTP_MAX_ATTEMPTS` (`5`), and persistent `OTP_HASH_SECRET`.
  - `client/.env.local` sets `NEXT_PUBLIC_API_URL` (e.g., `http://localhost:5055/api/v1`).
- **Production Backend Hosting (Dedicated Node.js host):**
  - Configure `NODE_ENV=production`, `MONGODB_URI` (Atlas), `CORS_ORIGIN`, persistent >=32-char `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`, dedicated persistent `OTP_HASH_SECRET`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` (verified sender in Brevo), `BREVO_SENDER_NAME`, and `OTP_*` policies outside source control (host secret store / `.env`). `env.ts` rejects production startup if `MONGODB_URI`, >=32-char JWT secrets, `BREVO_API_KEY`, or `BREVO_SENDER_EMAIL` are missing.
  - Keep `TEST_MONGODB_URI` strictly pointed at a disposable test database/cluster in CI or developer environments — never point `TEST_MONGODB_URI` at the client/production cluster or database.
- **Production Frontend Hosting (Vercel):**
  - Set `NEXT_PUBLIC_API_URL` to the deployed backend `/api/v1` base URL (plus public keys such as `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_RAZORPAY_KEY_ID` when integrated). **Never** place `BREVO_API_KEY` or `OTP_HASH_SECRET` in Vercel frontend environment variables.
