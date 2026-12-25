# Arosa Biotech — Database Schema

> **Status:** Phase 2.1 implements `Product` and `ProductVariant` schemas and indexes, seeded from the authoritative [docs/product-catalog.md](product-catalog.md). User, Cart, Order, Payment, and Webhook collections remain planned for subsequent phases.

---

## 1. Database Platform

- **Engine:** MongoDB (Local MongoDB in development; MongoDB Atlas in production)
- **ODM:** Mongoose (`server/src/config/database.ts`)
- **Conventions:**
  - `timestamps: true` (`createdAt`, `updatedAt`) on domain collections
  - `versionKey: false` on catalog documents
  - Explicit indexes for slug, SKU, and publication/active filtering
  - Strict TypeScript interfaces paired with Mongoose schemas

---

## 2. Implemented Collections (Phase 2.1)

### `products` (`Product` — `server/src/models/product.model.ts`)

Stores shared product identity, marketing copy, structured nutrition, regulatory metadata, and publication state for a single main product (`AROWHEY++ Sugar-Free Whey Protein Powder`), avoiding duplication across flavour variants.

| Field | Type | Notes |
|---|---|---|
| `name` | `String` | Required, trimmed (`2..200` chars) |
| `slug` | `String` | Required, lowercase hyphenated slug, unique index |
| `brand` | `String` | Required (`"AROWHEY++"`) |
| `category` | `String` | Required (`"Health & Nutrition – Protein Supplement"`) |
| `tagline` | `String` | Optional tagline |
| `description` | `String` | Required shared product description |
| `productTypes` | `String[]` | Non-empty array of product classifications |
| `features` | `String[]` | Non-empty array of shared key features |
| `benefits` | `{ title, description }[]` | Non-empty array of structured product benefits |
| `nutritionalInfo` | `Object` | Structured `{ servingSize: { value, unit }, rdaNote, macronutrients[], vitamins[], essentialMinerals[], otherComponents[] }`; each entry stores `{ name, per100g: { value, unit }, perServing: { value, unit } }` |
| `ingredients` | `Object` | `{ items: string[], additionalNote?: string }` |
| `servingRecommendations` | `Object` | `{ recommendedUsage, servingSizeNote }` |
| `ageSuitability` | `Object` | `{ suggestedWebsiteCategory, adultsGuidance, childrenGuidance, recoveryGuidance }` |
| `certificationsAndManufacturer` | `Object` | `{ fssaiLicenseNumber, marketedBy, manufacturedBy, productType }` |
| `preparationInstructions` | `String[]` | Ordered preparation steps |
| `storageInstructions` | `String[]` | Storage directives |
| `safetyInformation` | `String[]` | Regulatory & safety disclaimers |
| `images` | `ProductImage[]` | `{ url, alt, publicId?, assetType?, isPrimary? }`; empty `[]` until actual images are delivered |
| `seo` | `Object` | `{ title?, description?, keywords[] }` |
| `isPublished` | `Boolean` | Public catalog visibility flag (default `false`; `true` on seeded product) |
| `isActive` | `Boolean` | Soft activation flag (default `true`) |
| `createdAt`, `updatedAt` | `Date` | Managed by Mongoose `timestamps: true` |

**Indexes on `products`:**
- `{ slug: 1 }` (`unique: true`)
- `{ isPublished: 1, isActive: 1 }`
- `{ brand: 1, category: 1 }`

---

### `productvariants` (`ProductVariant` — `server/src/models/productVariant.model.ts`)

Stores variant-specific attributes linked to a parent `Product` (`productId` -> `products._id`). Exactly two variants exist for AROWHEY++: `Chocolate` and `Kesar Elaichi`.

| Field | Type | Notes |
|---|---|---|
| `productId` | `ObjectId` | Required `ref: "Product"` |
| `flavour` | `String` | Required (`"Chocolate"`, `"Kesar Elaichi"`) |
| `slug` | `String` | Required lowercase slug (`"chocolate"`, `"kesar-elaichi"`) |
| `sku` | `String \| null` | Uppercase when set; `null` while pending confirmation |
| `skuStatus` | `String` | `"pending_confirmation"` \| `"confirmed"` |
| `netWeight` | `{ value, unit }` | `{ value: 300, unit: "g" }` |
| `packaging` | `Object` | `{ sachetCount: 9, sachetWeightGrams: 33.3, description: "9 individual sachets" }` |
| `mrp` | `Number` | Required (`1312.5` for ₹1,312.50 per pack) |
| `currency` | `String` | Default `"INR"` |
| `sellingPrice` | `Number \| null` | `null` until confirmed; validated `> 0` and `<= mrp` when set |
| `discountedPrice` | `Number \| null` | `null` until confirmed; validated `> 0`, `<= sellingPrice`, and `<= mrp` when set |
| `pricingStatus` | `String` | `"pending_confirmation"` \| `"confirmed"` |
| `stockQuantity` | `Number \| null` | `null` until confirmed; non-negative integer when set |
| `availabilityStatus` | `String` | `"pending_confirmation"` \| `"in_stock"` \| `"out_of_stock"` |
| `images` | `ProductImage[]` | Variant-specific images; empty `[]` until actual images are delivered |
| `isActive` | `Boolean` | Public variant visibility flag (default `true`) |
| `sortOrder` | `Number` | Display order (`1` Chocolate, `2` Kesar Elaichi) |
| `createdAt`, `updatedAt` | `Date` | Managed by Mongoose `timestamps: true` |

**Indexes on `productvariants`:**
- `{ productId: 1, slug: 1 }` (`unique: true`)
- `{ productId: 1, flavour: 1 }` (`unique: true`)
- `{ productId: 1, isActive: 1, sortOrder: 1 }`
- `{ sku: 1 }` (`unique: true`, `partialFilterExpression: { sku: { $type: "string" } }`) — permits multiple variants with `sku: null` while pending, and strictly prevents duplicate non-null SKUs

---

## 3. Unresolved Business Information (Pending Client Confirmation)

- **Selling price** & **discounted price** per variant (`pricingStatus: "pending_confirmation"`, `sellingPrice: null`)
- **Official SKUs** (`skuStatus: "pending_confirmation"`, `sku: null`)
- **Opening stock quantities** & stock availability (`availabilityStatus: "pending_confirmation"`, `stockQuantity: null`)
- **Actual product packaging & flavour image URLs** (`images: []`)

---

## 4. `users` Collection (`server/src/models/user.model.ts`)

Stores customer and staff/admin accounts with strict role separation and hidden credential fields.

| Field | Type | Notes |
|---|---|---|
| `fullName` | `String` | Trimmed (2–100 chars), required |
| `email` | `String` | Lowercased, trimmed, unique index |
| `mobileNumber` | `String` | 10-digit Indian mobile (`/^[6-9]\d{9}$/`) |
| `passwordHash` | `String` | `bcryptjs` hash (`select: false`) |
| `role` | `String` | `"customer"` \| `"admin"` \| `"staff"` (default `"customer"`) |
| `isActive` | `Boolean` | Soft activation flag (`default: false` until OTP verification) |
| `isEmailVerified` | `Boolean` | Customer email verification state (`default: false`) |
| `emailVerifiedAt` | `Date \| null` | Timestamp of OTP email verification |
| `tokenVersion` | `Number` | Incremented on password reset to revoke active JWT sessions (`default: 0`) |
| `passwordResetTokenHash` | `String \| null` | SHA-256 hash of single-use reset authorization (`select: false`) |
| `passwordResetExpiresAt` | `Date \| null` | Reset token expiry (`select: false`) |
| `lastLoginAt` | `Date \| null` | Updated on successful login |
| `createdAt`, `updatedAt` | `Date` | Mongoose `timestamps: true` |

**Indexes on `users`:** `{ email: 1 }` (`unique: true`), `{ role: 1, isActive: 1 }`.

---

## 5. `addresses` Collection (`server/src/models/address.model.ts`)

Stores customer delivery addresses owned strictly by `userId`.

| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId` | Reference to `User`, indexed |
| `fullName` | `String` | Recipient full name |
| `mobileNumber` | `String` | 10-digit Indian mobile number |
| `houseFlatBuilding` | `String` | House / Flat / Building |
| `streetAreaLocality` | `String` | Street / Area / Locality |
| `landmark` | `String` | Optional |
| `city`, `state` | `String` | City and state |
| `pinCode` | `String` | 6-digit Indian PIN (`/^[1-9][0-9]{5}$/`) |
| `isDefault` | `Boolean` | Default checkout address flag |
| `serviceability` | `Object` | `{ provider: "shiprocket", status: "pending_integration" \| "serviceable" \| "not_serviceable", checkedAt: Date \| null }` |
| `createdAt`, `updatedAt` | `Date` | Mongoose `timestamps: true` |

**Indexes on `addresses`:** `{ userId: 1, isDefault: -1, updatedAt: -1 }`.

---

## 6. `otpverifications` Collection (`server/src/models/otpVerification.model.ts`)

Stores single-use, purpose-bound 6-digit email OTP verification challenges for customer registration and password recovery. Plaintext OTP codes are never persisted.

| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId \| null` | Reference to `User` (`default: null`) |
| `email` | `String` | Normalized lowercase email, required |
| `purpose` | `String` | `"registration"` \| `"password_reset"`, required |
| `otpHash` | `String` | HMAC-SHA256 hash of `purpose:email:otp` (`select: false`) |
| `expiresAt` | `Date` | Challenge expiration (default 5 minutes; checked explicitly during verification) |
| `attempts` | `Number` | Failed verification attempt counter (`default: 0`) |
| `maxAttempts` | `Number` | Maximum allowed attempts (`default: 5`) |
| `lastSentAt` | `Date` | Timestamp of last email dispatch for 60s resend cooldown enforcement |
| `verifiedAt` | `Date \| null` | Timestamp when challenge was verified and consumed |
| `consumedAt` | `Date \| null` | Non-null once consumed atomically (`default: null`) |
| `createdAt`, `updatedAt` | `Date` | Mongoose `timestamps: true` |

**Indexes on `otpverifications`:**
- `{ expiresAt: 1 }` with `{ expireAfterSeconds: 0 }` (MongoDB TTL cleanup)
- `{ email: 1, purpose: 1 }` with `{ unique: true, partialFilterExpression: { consumedAt: null } }` (prevents duplicate active challenges per email & purpose)

---

## 7. Planned Collections (Later Phases)

- `carts`: Optional server-persisted shopping carts (`userId`, `items[]`, `timestamps`)
- `orders`: Placed orders, Razorpay payment metadata, Shiprocket fulfillment metadata (`orderNumber`, `userId`, `items[]`, `totals`, `payment`, `fulfillment`, `orderStatus`, `timestamps`)
- `webhook_events`: Idempotency log for Razorpay and Shiprocket webhooks (`provider`, `eventId`, `eventType`, `payload`, `processedAt`, `status`)
