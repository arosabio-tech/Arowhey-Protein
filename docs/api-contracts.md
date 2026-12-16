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

## 3. Planned Endpoint Groups (Phase 2.2+ — Not Yet Implemented)

| Group | Base Route | Notes |
|---|---|---|
| Authentication | `/api/v1/auth` | Register, login, logout, refresh/current user (JWT + HTTP-only cookies) |
| Cart | `/api/v1/cart` | Cart retrieval and item quantity mutations |
| Orders & Checkout | `/api/v1/orders`, `/api/v1/payments` | Order creation, Razorpay order verification |
| Admin | `/api/v1/admin` | Protected product, variant, order, and media management |
| Webhooks | `/api/v1/webhooks/razorpay`, `/api/v1/webhooks/shiprocket` | Signature-verified asynchronous event handlers |
