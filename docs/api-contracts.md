# Arosa Biotech — API Contracts

> **Base Path:** `/api/v1`  
> **Status:** Phase 1 health endpoints and Phase 2.1 public product catalog endpoints are implemented. Authentication, cart, checkout, payment, shipping, and admin CRUD endpoints remain planned for subsequent phases.

---

## 1. Response & Error Conventions

### Success Envelope
```json
{
  "success": true,
  "message": "string",
  "data": {}
}
```

### Error Envelope
```json
{
  "success": false,
  "message": "string",
  "errors": []
}
```

- `errors` is included for Zod validation failures (`400`), Mongoose validation/cast errors (`400`), and duplicate-key conflicts (`409`).
- Stack traces are never exposed when `NODE_ENV === "production"`.

---

## 2. Implemented Endpoints

### Health Endpoints (Phase 1)

#### `GET /api/v1/health`
Combined service health and database readiness check. Returns `200 OK` when the database is connected and responds to ping, or `503 Service Unavailable` when the database is not ready.

#### `GET /api/v1/health/live`
Process liveness probe. Returns `200 OK` whenever the Express server is running.

#### `GET /api/v1/health/ready`
Database readiness probe. Pings MongoDB and returns `200 OK` when ready (`database.ready: true`), or `503 Service Unavailable` otherwise.

---

### Public Product Catalog Endpoints (Phase 2.1)

All public catalog endpoints filter strictly to **published and active products** (`isPublished: true`, `isActive: true`) and **active variants** (`isActive: true`).

#### `GET /api/v1/products`

Returns a paginated list of published, active products along with their active variants.

**Query Parameters (Validated via Zod):**
- `page` *(optional, integer >= 1, default `1`)*
- `limit` *(optional, integer `1..50`, default `10`)*
- `category` *(optional, exact case-insensitive match)*
- `brand` *(optional, exact case-insensitive match)*
- `search` *(optional, case-insensitive partial match across `name`, `description`, `brand`, `category`)*
- `sort` *(optional: `newest` | `oldest` | `name_asc` | `name_desc`, default `newest`)*

**Example Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": {
    "items": [
      {
        "_id": "67...",
        "name": "AROWHEY++ Sugar-Free Whey Protein Powder",
        "slug": "arowhey-sugar-free-whey-protein-powder",
        "brand": "AROWHEY++",
        "category": "Health & Nutrition – Protein Supplement",
        "tagline": "AROWHEY++ – Protein for Every Body.",
        "description": "...",
        "productTypes": ["80% Concentrated Whey Protein", "..."],
        "features": ["80% Concentrated Whey Protein", "..."],
        "benefits": [{ "title": "Supports Muscle Recovery", "description": "..." }],
        "nutritionalInfo": {
          "servingSize": { "value": 33.3, "unit": "g" },
          "rdaNote": "...",
          "macronutrients": [{ "name": "Total Energy", "per100g": { "value": 165, "unit": "kcal" }, "perServing": { "value": 55, "unit": "kcal" } }],
          "vitamins": [],
          "essentialMinerals": [],
          "otherComponents": []
        },
        "ingredients": { "items": ["Whey Protein (80%)", "..."], "additionalNote": "..." },
        "servingRecommendations": { "recommendedUsage": "...", "servingSizeNote": "..." },
        "ageSuitability": { "suggestedWebsiteCategory": "Adults (18+)", "adultsGuidance": "...", "childrenGuidance": "...", "recoveryGuidance": "..." },
        "certificationsAndManufacturer": {
          "fssaiLicenseNumber": "10821999000478",
          "marketedBy": "Arosa Biotech Private Limited",
          "manufacturedBy": "Srijan Lifesciences Pvt. Ltd.",
          "productType": "Dietary Health Supplement"
        },
        "preparationInstructions": ["..."],
        "storageInstructions": ["..."],
        "safetyInformation": ["..."],
        "images": [],
        "isPublished": true,
        "isActive": true,
        "variants": [
          {
            "_id": "67...",
            "flavour": "Chocolate",
            "slug": "chocolate",
            "sku": null,
            "skuStatus": "pending_confirmation",
            "netWeight": { "value": 300, "unit": "g" },
            "packaging": { "sachetCount": 9, "sachetWeightGrams": 33.3, "description": "9 individual sachets" },
            "mrp": 1312.5,
            "currency": "INR",
            "sellingPrice": null,
            "discountedPrice": null,
            "pricingStatus": "pending_confirmation",
            "stockQuantity": null,
            "availabilityStatus": "pending_confirmation",
            "images": [],
            "isActive": true,
            "sortOrder": 1
          },
          {
            "_id": "67...",
            "flavour": "Kesar Elaichi",
            "slug": "kesar-elaichi",
            "sku": null,
            "skuStatus": "pending_confirmation",
            "netWeight": { "value": 300, "unit": "g" },
            "packaging": { "sachetCount": 9, "sachetWeightGrams": 33.3, "description": "9 individual sachets" },
            "mrp": 1312.5,
            "currency": "INR",
            "sellingPrice": null,
            "discountedPrice": null,
            "pricingStatus": "pending_confirmation",
            "stockQuantity": null,
            "availabilityStatus": "pending_confirmation",
            "images": [],
            "isActive": true,
            "sortOrder": 2
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalItems": 1,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPreviousPage": false
    }
  }
}
```

#### `GET /api/v1/products/:slug`

Returns the full details of a published, active product along with its active variants.

- **Route Parameter:** `slug` (lowercase alphanumeric words separated by hyphens, e.g. `arowhey-sugar-free-whey-protein-powder`)
- **Responses:**
  - `200 OK`: `{ success: true, message: "Product retrieved successfully", data: { ...product, variants: [...] } }`
  - `400 Bad Request`: Invalid slug format
  - `404 Not Found`: Product does not exist, is unpublished, or is inactive

#### `GET /api/v1/products/:slug/variants`

Returns active variants for a published, active product.

- **Route Parameter:** `slug`
- **Query Parameters (Validated via Zod):**
  - `availability` *(optional: `pending_confirmation` | `in_stock` | `out_of_stock`)*
  - `flavour` *(optional, case-insensitive exact match, e.g. `Chocolate`)*
- **Responses:**
  - `200 OK`: `{ success: true, message: "Product variants retrieved successfully", data: { product: { _id, name, slug, brand, category }, variants: [...] } }`
  - `400 Bad Request`: Invalid slug or query parameter
  - `404 Not Found`: Product does not exist, is unpublished, or is inactive

---

## 3. Customer Authentication, Address & Checkout Endpoints (Phase 3.2)

All browser auth cookies (`arowhey_access_token` at path `/`, `arowhey_refresh_token` at path `/api/v1/auth`) are `HttpOnly`, `SameSite=Lax`, and `Secure` in production. State-changing routes enforce `csrfOriginGuard` (`Origin` / `Referer` / `Sec-Fetch-Site`). Client-supplied user IDs or prices are never trusted; identity is derived strictly from the verified JWT session.

### Auth Routes (`/api/v1/auth`)
- `POST /api/v1/auth/register` *(IP + email rate-limited)*: Validates customer registration, rejects verified duplicates (`409`), creates/updates an unverified customer record (`isEmailVerified: false`, `isActive: false`), stores an HMAC-hashed 6-digit `registration` OTP, delivers it via Brevo, and returns `{ verificationRequired: true, email, expiresInMinutes, resendCooldownSeconds }` (zero auth cookies issued prior to verification).
- `POST /api/v1/auth/verify-registration-otp` *(IP + email rate-limited)*: Verifies the 6-digit `registration` OTP atomically (expiry + max attempts), activates the customer (`isEmailVerified: true`, `isActive: true`), sets auth cookies, and returns `{ user }`.
- `POST /api/v1/auth/resend-registration-otp` *(IP + email rate-limited)*: Enforces 60-second cooldown (`429`), invalidates previous `registration` OTPs, issues a fresh 6-digit code, and sends via Brevo.
- `POST /api/v1/auth/login` *(rate-limited)*: Verifies credentials, blocks unverified accounts (`403`) after valid password check, returns uniform `401` on invalid credentials without leaking email existence, sets auth cookies, returns `{ user }`.
- `POST /api/v1/auth/logout`: Clears auth and reset-authorization cookies (`200`).
- `POST /api/v1/auth/refresh` *(rate-limited)*: Rotates access and refresh cookies using `arowhey_refresh_token` and checks `tokenVersion`.
- `GET /api/v1/auth/me` *(authenticated)*: Returns `{ user }`.
- `POST /api/v1/auth/forgot-password` *(IP + email rate-limited)*: Generates a 6-digit `password_reset` OTP for eligible verified accounts, sends via Brevo, and always returns the generic response `"If an account exists for this email, a verification code has been sent."`.
- `POST /api/v1/auth/verify-reset-otp` *(IP + email rate-limited)*: Atomically verifies the `password_reset` OTP and sets a single-use HTTP-only reset authorization cookie (`arowhey_reset_auth` scoped to `/api/v1/auth/reset-password`) without exposing any token in JSON.
- `POST /api/v1/auth/reset-password` *(rate-limited)*: Verifies `arowhey_reset_auth` cookie bound to `email`, hashes new password, increments `tokenVersion` (revoking all existing JWT sessions), clears cookies (`200`).

### Delivery Address Routes (`/api/v1/addresses`) — Customer Only (`authenticate` + `requireRole("customer")`)
- `GET /api/v1/addresses`: Lists only addresses belonging to `req.user.id`.
- `POST /api/v1/addresses`: Creates an Indian delivery address (`fullName`, `mobileNumber`, `houseFlatBuilding`, `streetAreaLocality`, optional `landmark`, `city`, `state`, 6-digit `pinCode`, `isDefault`) with Shiprocket serviceability placeholder (`status: "pending_integration"`).
- `PATCH /api/v1/addresses/:addressId`: Updates an owned address (`404` if not owned by customer).
- `DELETE /api/v1/addresses/:addressId`: Deletes an owned address (`404` if not owned by customer) and reassigns `isDefault` if needed.

### Checkout Validation Route (`/api/v1/checkout`) — Customer Only (`authenticate` + `requireRole("customer")`)
- `POST /api/v1/checkout/validate`: Validates `{ addressId, items: [{ variantId, quantity }] }` against MongoDB:
  - Enforces customer ownership of `addressId` (`404` otherwise).
  - Verifies active variants under published active products, stock availability (`409` on out-of-stock/insufficient stock), and confirmed selling prices (`422` when `sellingPrice` or `stockQuantity` is `pending_confirmation`).
  - Computes authoritative `mrpTotal`, `subtotal`, and `savingsTotal` server-side, attaches Shiprocket shipping placeholder (`amount: null`), and sets `orderCreationAllowed: false` until Razorpay/Shiprocket phases.

### Admin Authentication & Workspace Routes (Admin Panel Phase 1)
- `POST /api/v1/auth/admin/login` *(rate-limited + CSRF origin guarded)*: Verifies credentials, enforces active & verified account status, rejects `"customer"` accounts (`403`) before setting cookies, issues HTTP-only access & refresh cookies (`admin` / `staff`), and returns `{ user }`.
- `POST /api/v1/auth/admin/refresh` *(rate-limited + CSRF origin guarded)*: Rotates access & refresh cookies for verified `"admin"` / `"staff"` accounts (`403` if customer).
- `POST /api/v1/auth/admin/logout` *(CSRF origin guarded)*: Increments `tokenVersion` server-side when valid session cookies are present and clears all HTTP-only auth cookies (`200`).
- `GET /api/v1/admin/session` *(protected: `authenticate` + `requireRole("admin", "staff")`)*: Returns backend-verified `{ user }` for the active admin/staff session (`401` when unauthenticated/expired/revoked, `403` when customer).
- `GET /api/v1/admin/dashboard` *(protected: `authenticate` + `requireRole("admin", "staff")`)*: Returns `{ admin, phase, modules }` with Phase 1 status and planned module directory (no fabricated sales/inventory metrics).

---

## 4. Planned Endpoint Groups (Later Phases)

| Group | Base Route | Notes |
|---|---|---|
| Orders & Payments | `/api/v1/orders`, `/api/v1/payments` | Order placement and Razorpay order/signature verification |
| Shipping | `/api/v1/shipping` | Live Shiprocket PIN serviceability & shipment booking |
| Admin Modules | `/api/v1/admin/*` | Protected (`requireRole("admin", "staff")`) catalog, inventory, customer, coupon, and staff management |
| Webhooks | `/api/v1/webhooks/razorpay`, `/api/v1/webhooks/shiprocket` | Signature-verified asynchronous event handlers |
