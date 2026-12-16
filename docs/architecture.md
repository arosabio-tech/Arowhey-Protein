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
| `/products/[slug]` | Product details page with image gallery, interactive flavour selector (`Chocolate`, `Kesar Elaichi`), variant specs (SKU, net weight, packaging, availability), nutrition tables, ingredients, preparation, storage, safety, and FSSAI/manufacturer details |

### Component & Module Structure (`client/src/`)
| Directory | Contents |
|---|---|
| `types/` | `product.ts` — TypeScript interfaces aligned with `/api/v1/products*` contracts |
| `lib/` | `env.ts` (`NEXT_PUBLIC_API_URL`), `apiClient.ts` (Axios instance + `ApiClientError`), `formatters.ts` (INR currency & availability labels) |
| `services/` | `productService.ts` — `fetchProducts`, `fetchProductBySlug`, `fetchProductVariants` |
| `stores/` | `productStore.ts` — Zustand store caching catalog items, product-by-slug records, selected flavour variant state, loading/error states, and in-flight request deduplication |
| `hooks/` | `useProducts.ts` — `useProducts`, `useProductBySlug`, `useProductVariants` hooks decoupling data fetching from presentation components |
| `components/ui/` | Design-system primitives: `Container`, `Button` / `ButtonLink`, `Badge`, `SectionHeading`, `LoadingState`, `ErrorState`, `EmptyState` |
| `components/layout/` | `AnnouncementBar`, `Header` (responsive navigation + mobile menu), `Footer` |
| `components/home/` | `HeroSection` (Framer Motion entrance), `HomeStorefrontView` |
| `components/shop/` | `ShopView` |
| `components/product/` | `ProductCard`, `ProductDetailView`, `ProductGallery`, `FlavourSelector`, `PriceDisplay`, `FeatureCards`, `BenefitsSection`, `NutritionTable`, `IngredientsSection`, `PreparationSteps`, `SafetyInformation` |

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
| `models/` | Mongoose schemas (`Product`, `ProductVariant`) and indexes |
| `controllers/` | HTTP request/response orchestration (`health.controller.ts`, `product.controller.ts`) |
| `services/` | Domain business logic (`health.service.ts`, `product.service.ts`) |
| `routes/` | Express routers mounted under `/api/v1` (`health`, `products`) |
| `middleware/` | Centralized `errorHandler` (Zod, `ApiError`, Mongoose `CastError`/`ValidationError`, duplicate key `11000`), `notFoundHandler`, `rateLimiter`, `validateRequest` |
| `validators/` | Zod schemas for validating request params and query strings |
| `utils/` | Shared helpers (`ApiError`, `ApiResponse`, `asyncHandler`) |
| `seeds/` | Idempotent AROWHEY++ product & variant seed script (`seedProducts.ts`) |
| `webhooks/` | Reserved for Razorpay and Shiprocket webhooks in later phases |
