# AROWHEY++ Product Details Page (PDP): Primary Product Section Audit

**Scope:** Primary product section on `/products/[slug]` (`client/src/app/(storefront)/products/[slug]/page.tsx`)  
**Status:** Audit Only — **Zero source code, image, API, or CSS modifications made**  
**Live URL Inspected:** `http://localhost:3000/products/arowhey-sugar-free-whey-protein-powder` across Desktop (`1440x900`), Tablet (`768x1024`), and Mobile (`390x844`)

---

## 1. Current Product Section Architecture

The Product Details Page renders inside `StorefrontLayout` and delegates rendering to `ProductDetailView` wrapped in React `<Suspense>`:

1. **Breadcrumb Bar:** Displays `Home / Shop / {product.name}` above the primary section.
2. **Two-Column Primary Showcase (`lg:grid-cols-12 lg:items-start gap-10`):**
   - **Left Column (`lg:col-span-6 lg:sticky lg:top-24`):** `<ProductGallery />` pinned sticky on desktop scroll, displaying one primary image container (`aspect-[4/4.2]`) and a 4-column thumbnail grid (`grid-cols-4 gap-3`).
   - **Right Column (`lg:col-span-6 space-y-7`):**
     - Brand & Category badges (`Badge`: `AROWHEY++`, `Health & Nutrition – Protein Supplement`)
     - `<h1>` Product Name & Tagline
     - `<PriceDisplay />` (MRP `₹1,312.50` + `"Selling price pending confirmation"` badge when selling price is unconfirmed)
     - `<FlavourSelector />` (`role="radiogroup"` cards for `Chocolate` and `Kesar Elaichi` showing weight, sachet packaging, availability label, and SKU)
     - `<AddToCartControls />` (Quantity `-` / `+` stepper + primary `"Add {Flavour} to Cart"` button + cart item feedback banner)
     - `Selected Variant Specifications` grid (`Flavour`, `Net Weight`, `Packaging`, `SKU`, `Availability`, `Stock Quantity`)
     - `About This Supplement` (`productTypes` outline badges + multi-paragraph `description`)
     - `Back to Shop` navigation link
3. **State & URL Synchronization:**
   - `useProductBySlug(slug, initialFlavour)` fetches and caches the product in `useProductStore`.
   - `initialFlavour` reads `?flavour=` from `useSearchParams()` and automatically selects the matching variant (`chocolate` or `kesar-elaichi`), falling back to `product.variants[0]`.
   - Clicking a flavour calls `handleSelectFlavour(variantSlug)` to update Zustand state and sync `?flavour=...` cleanly via `window.history.replaceState`.

---

## 2. Existing Component and File Mapping

| File Path | Component / Utility | Role in Primary PDP Section |
|---|---|---|
| `client/src/app/(storefront)/products/[slug]/page.tsx` | `ProductDetailsPage` | Route entry wrapping `ProductDetailView` in `<Suspense>` |
| `client/src/components/product/ProductDetailView.tsx` | `ProductDetailView` | Main PDP controller & 12-column grid composition (`ProductGallery` + right-hand purchase column) |
| `client/src/components/product/ProductGallery.tsx` | `ProductGallery` | Renders Cloudinary gallery (`resolvedOfficial`) or 4-slide editorial fallback (`editorialSlides`) + thumbnails |
| `client/src/components/product/FlavourSelector.tsx` | `FlavourSelector` | Two-option interactive flavour radiogroup (`Chocolate`, `Kesar Elaichi`) |
| `client/src/components/product/PriceDisplay.tsx` | `PriceDisplay` | Formats `INR` MRP (`₹1,312.50`), active selling/discounted price when confirmed, or pending warning badge |
| `client/src/components/product/AddToCartControls.tsx` | `AddToCartControls` | Local quantity stepper (`1..maxAllowed`), `useCartStore.addItem`, availability gate, live cart badge/feedback |
| `client/src/lib/mediaSlots.ts` | `EDITORIAL_MEDIA_SLOTS`, `resolveVariantEditorialImage`, `resolveGalleryAssets` | Central local asset paths and Cloudinary-first image resolution helpers |
| `client/src/hooks/useProducts.ts` | `useProductBySlug` | Product fetch, `?flavour=` query matching, and active variant state selection |
| `client/src/lib/cartUtils.ts` | `isVariantAddable`, `getMaxQuantityForVariant` | Variant add-to-cart eligibility & stock cap logic |
| `client/src/lib/formatters.ts` | `formatCurrency`, `getAvailabilityLabel` | Currency and availability status label formatting |

---

## 3. Current Image Loading and Fallback Behaviour

### Resolution Priority (`ProductGallery.tsx` & `mediaSlots.ts`)
1. **Variant Cloudinary images (`variantImages`):** If `selectedVariant.images.length > 0`, renders those official images (`object-contain p-6` inside `bg-light`, `aspect-[4/4.2]`). Thumbnails only appear if `length > 1`.
2. **Product Cloudinary images (`productImages`):** Used if `variantImages` is empty and `product.images.length > 0`.
3. **Editorial Fallback Gallery (`editorialSlides`):** Active whenever both `variantImages` and `productImages` are `[]` (current database seed state).

### Current Fallback Gallery Composition
- `ProductGallery` mounts with `key={selectedVariant?.slug ?? "default"}` in `ProductDetailView.tsx`, resetting `selectedIndex` cleanly to `0` on flavour switch.
- Switching from **Chocolate** to **Kesar Elaichi**:
  - Updates Slide 1 via `resolveVariantEditorialImage(selectedVariant)`:
    - Chocolate → `/images/editorial/hero-chocolate.jpg` (`1344 x 756`)
    - Kesar Elaichi → `/images/editorial/flavour-kesar-elaichi.jpg` (`1344 x 756`)
  - Updates top-left overlay badge (`"{flavourName} Pack"`) and bottom overlay caption (`"Editorial {flavourName} visual · Official packaging photography pending client delivery"`).
  - Slides 2–4 remain shared across both flavours (`/images/editorial/prep-step-1.jpg`, `prep-step-2.jpg`, `ingredients-flatlay.jpg`).
- **Missing Image / Broken URL Handling:** Neither branch attaches an `onError` handler on `<Image />`; if a remote URL fails to load, the browser shows broken-image state instead of falling back gracefully.
- **Aspect Ratio Behavior:**
  - The Cloudinary branch uses `object-contain p-6`, avoiding distortion or cropping.
  - The editorial fallback branch uses `object-cover` with custom focal points (`object-[74%_center]` for Chocolate, `object-[28%_center]` for Kesar, `object-[32%_center]` for Flat-lay), which significantly crops the `16:9` (`1.778`) legacy images inside the `4/4.2` (`0.952`) frame.

---

## 4. Official Product Image Assessment

> **Filename Discrepancy Found on Disk:**  
> Your request referenced `.jpg.webp`, whereas the files placed in `client/public/images/editorial/` are:
> - `client/public/images/editorial/Product_01.jpeg.jpeg` (**Kesar Elaichi**)
> - `client/public/images/editorial/Product_02.jpeg.jpeg` (**Chocolate**)  
> Both files are standard JPEG images (`.jpeg`) with double `.jpeg.jpeg` extensions.

| File (`client/public/images/editorial/`) | Flavour | Verified Dimensions | Aspect Ratio | Size | Visual Inspection Findings |
|---|---|---|---|---|---|
| `Product_01.jpeg.jpeg` | **Kesar Elaichi** | `1176 x 1234` | `0.953` | `572,305` bytes | Studio front shot showing the AROWHEY++ Kesar Elaichi `300g` box, matching `33g` single-serving sachet, prepared golden saffron-cardamom shake glass, saffron bowl, and green cardamom pods on an Ice Blue studio gradient. |
| `Product_02.jpeg.jpeg` | **Chocolate** | `1176 x 1234` | `0.953` | `542,153` bytes | Studio front shot showing the AROWHEY++ Chocolate `300g (9*33)` box, matching `33g` single-serving sachet, prepared chocolate whey shake with milk splash, and dark chocolate curls/chunks on an Ice Blue studio gradient. |

### Primary Gallery Suitability Verdict
- **Near-exact Aspect Ratio Match:** `1176 / 1234 = 0.953` matches the existing `aspect-[4/4.2]` (`0.9524`) main stage almost **1:1**, eliminating aspect distortion and edge cropping.
- **Colour & Brand Alignment:** Both share the soft Ice Blue studio background that integrates naturally with the site's `#E3F6FF` (`bg-light`) / `#FFFFFF` (`bg-surface`) theme tokens.
- **Critical Rendering Requirement:** Both images contain full retail packaging typography (`Arowhey++`, `80% CONCENTRATED WHEY PROTEIN`, flavour name, `300g` / `33g` weight) extending close to the top and bottom edges. If rendered through the current editorial fallback branch (`object-cover` + dark navy gradient overlays at top and bottom), the bottom dark `"pending client delivery"` bar and top pills **would cover the `300g` / `33g` weight labels and the top branding**. These official packshots should render cleanly (without dark `"pending"` overlays) using `object-contain` or full-bleed `0.953` fit with zero obstructive caption bars.

---

## 5. Homepage Image Reuse Recommendations

Evaluated all existing files in `client/public/images/editorial/`:

### Suitable New Branded Homepage Assets for Secondary PDP Gallery

| Existing Asset (`client/public/images/editorial/`) | Dimensions & Ratio | Visual Content | PDP Suitability & Recommended Use |
|---|---|---|---|
| `daily-protein-chocolate-02.jpg` | `1128 x 1359` (`0.830`) | Standing Chocolate `33g` sachet beside a full chocolate shake glass and dark chocolate squares | **High — Chocolate-specific Secondary Slide.** Highlights single-sachet serving size and blended chocolate texture. Render with `object-contain bg-light` (or `object-cover object-center`) to protect top sachet crimp & bottom label. |
| `daily-protein-kesar-elaichi-03.jpg` | `1504 x 1812` (`0.830`) | Two hands holding opened Kesar Elaichi `33g` sachet above milk glass with saffron & cardamom pods | **High — Kesar Elaichi-specific Secondary Slide.** Demonstrates sachet opening & traditional saffron/cardamom ingredients. Render with `object-contain bg-light` or `object-[center_35%]`. |
| `everyday-protein.jpg` | `760 x 759` (`1.001`) | Hand pouring Chocolate `33g` sachet powder into a glass of milk | **High — Chocolate Preparation / Pour Slide** (square `1:1`, minimal `760px` upscale on `588px` desktop container). |
| `preparation-step-01.jpg` | `1008 x 1008` (`1.000`) | Hand holding glass of warm steaming milk beside standing Chocolate `33g` sachet | **Medium-High — Preparation Step 1** (`1008x1008` matches `1:1` thumbnails cleanly; visually features Chocolate sachet). |
| `preparation-step-02.jpg` | `1008 x 1008` (`1.000`) | Hand pouring opened Chocolate `33g` sachet into milk glass | **Medium-High — Shared Preparation Step** (demonstrates emptying `33.3 g` sachet; note Chocolate sachet is shown on package). |
| `preparation-step-03.jpg` | `1008 x 1008` (`1.000`) | Hand stirring blended whey protein shake with spoon beside Chocolate `33g` sachet | **Medium-High — Mixing Step** (`1008x1008` crisp square showing smooth dissolved texture). |
| `ingredient-showcase.jpg` | `2130 x 1015` (`2.099`) | Both `300g` packs surrounded by floating spheres of chocolate, almonds, milk splash, saffron, cardamom & whey powder | **High — Shared Ingredients & Formulation Slide.** Must use `object-contain bg-light` inside the `4/4.2` stage so neither box nor floating ingredient spheres are sliced horizontally. |
| `flavour-showcase.jpg` | `2130 x 1270` (`1.677`) | Both Chocolate & Kesar Elaichi `300g` packs with prepared glasses of both shakes | **High — Shared Dual-Flavour Comparison Slide.** Shows both packs side by side cleanly; must use `object-contain bg-light`. |

### Assets Not Recommended for PDP Main Gallery
- `daily-protein-lifestyle-01.jpg` (`376 x 914`, `0.411`): Too narrow (`376px` wide) for the `588px` desktop / `705px` tablet PDP gallery stage (would upscale `1.56x–1.87x` and blur) unless paired strictly inside a smaller card.
- `homepage-hero-banner.png` (`1521 x 826`): Compositionally similar to `flavour-showcase.jpg` (dual packs right-aligned with wide left negative space for hero typography); `flavour-showcase.jpg` and `Product_01`/`Product_02` frame the products much better inside a square/near-square gallery.
- Legacy unbranded demo images (`hero-chocolate.jpg`, `flavour-kesar-elaichi.jpg`, `ingredients-flatlay.jpg`, `benefits-ritual.jpg`, `prep-step-1.jpg`, `prep-step-2.jpg`, `prep-step-3.jpg`): Should be retired from PDP gallery slots once the official `Product_01` / `Product_02` and branded secondary visuals are integrated.

---

## 6. Recommended Flavour-Specific Gallery Structure

Recommended 4-slide structure per variant (maintaining `grid-cols-4` thumbnail layout cleanly while guaranteeing flavour accuracy and avoiding generic shared clutter):

| Gallery Position | Flavour | Recommended Image | Purpose |
|---|---|---|---|
| Primary | Chocolate | `/images/editorial/Product_02.jpeg.jpeg` | Main product image (`300g` box, `33g` sachet & chocolate shake) |
| Primary | Kesar Elaichi | `/images/editorial/Product_01.jpeg.jpeg` | Main product image (`300g` box, `33g` sachet & kesar elaichi shake) |
| Secondary (Slot 2) | Chocolate | `/images/editorial/daily-protein-chocolate-02.jpg` | Flavour-specific sachet & prepared chocolate drink visual |
| Secondary (Slot 2) | Kesar Elaichi | `/images/editorial/daily-protein-kesar-elaichi-03.jpg` | Flavour-specific sachet opening over milk with saffron & cardamom |
| Secondary (Slot 3) | Shared | `/images/editorial/preparation-step-02.jpg` *(or `preparation-step-03.jpg`)* | Preparation & mixing visual (note: if keeping strict flavour purity when Kesar Elaichi is active, Slot 3 can use `flavour-showcase.jpg` instead and reserve `preparation-step-01..03` for Chocolate or a 5th shared mixing slide) |
| Secondary (Slot 4) | Shared | `/images/editorial/ingredient-showcase.jpg` | Ingredients & dual-pack nutritional component showcase |

> **Alternative 5-Slide Option (Maximum Flavour Purity + Dual Comparison):**
> 1. Official Variant Packshot (`Product_02` or `Product_01`)
> 2. Variant Sachet Ritual (`daily-protein-chocolate-02.jpg` or `daily-protein-kesar-elaichi-03.jpg`)
> 3. Dual-Flavour Comparison (`flavour-showcase.jpg` — shared)
> 4. Mix & Dissolve Preparation (`preparation-step-03.jpg` — Chocolate, or shared prep demo)
> 5. Ingredient Highlights (`ingredient-showcase.jpg` — shared)

---

## 7. Desktop, Tablet and Mobile UI/UX Findings (Measured Live)

### Desktop (`1440x900`)
- **Gallery Proportions:** Main stage renders `588 × 617.4 px` (`0.9524`); sticky column (`lg:sticky lg:top-24`) stays anchored cleanly at `y: 96 px` while scrolling through specifications and description.
- **Above-the-Fold Check:** Primary title, MRP/pending badge, flavour selector, and Add to Cart controls sit comfortably in view; however, the 4-thumbnail row starts at `y: 852.3 px`, clipping the bottom half of thumbnails slightly below the `900 px` fold.
- **Interactive Clarity:** Selecting `Kesar Elaichi` updates `?flavour=kesar-elaichi`, active dark-navy flavour card, Variant Specifications, and CTA label cleanly.

### Tablet (`768x1024`)
- **Single-Column Stack Height Issue:** Below `lg:` (`1024px`), `lg:grid-cols-12` collapses to a single full-width column. The main gallery stage stretches to **`704.8 × 740.04 px`**, consuming **72.3% of the entire `1024 px` viewport height**.
- As a result, thumbnails clip at the bottom of the first screen (`y: 984..1151 px`), and the product `<h1>` (`y: 1229 px`), MRP (`y: 1388 px`), flavour selector (`y: 1539 px`), and Add to Cart (`y: 1735 px`) are pushed completely below the fold.

### Mobile (`390x844`)
- **No Horizontal Overflow:** `scrollWidth` stays cleanly within `390 px` (`main` width `375.2 px`, horizontal wheel shift `0 px`).
- **Thumbnail Caption Truncation:** Inside `grid-cols-4`, each thumbnail measures `76.8 × 76.8 px`. The bottom overlay bar (`23 px` tall) covers **30.6% of the thumbnail height** and truncates every label (`"Chocolate F..."`, `"33.3 g Singl..."`, `"Mix With W..."`, `"Ingredients ..."`).
- **Main Stage Caption Crowding:** On `343.2 × 360.35 px` mobile gallery, the bottom `"Editorial ... Official packaging photography pending..."` caption wraps to 2 lines (`51.98 px` tall, covering ~14.4% of lower photo space).
- **CTA Label Wrapping:** Placing the `129.6 px` quantity stepper inline beside the CTA compresses `"Add Chocolate to Cart"` onto 2 lines (`201.6 × 48 px`).

---

## 8. Existing Functionality That Must Be Preserved

1. **Cloudinary Precedence:** `variant.images` -> `product.images` -> local official/editorial fallback (`ProductGallery.tsx` & `resolveGalleryAssets`).
2. **Flavour State & URL Sync:** `useProductBySlug(slug, initialFlavour)` + `window.history.replaceState` `?flavour=` handling and `key={selectedVariant?.slug}` index reset on flavour switch.
3. **Price & Inventory Authority:** `PriceDisplay` strictly shows MRP + `"Selling price pending confirmation"` when `pricingStatus === "pending_confirmation"`, never presenting MRP as selling price.
4. **Cart Safety (`AddToCartControls` & `cartUtils.ts`):** Preserves variant-keyed quantity stepper (`key={selectedVariant?._id}`), `MAX_CART_ITEM_QUANTITY` (`20`) or stock cap, `isVariantAddable`, duplicate-item quantity merging, and `aria-live` feedback.

---

## 9. Identified Issues and Severity

| Severity | Location | Issue Description |
|---|---|---|
| **High** | `ProductGallery.tsx`, `mediaSlots.ts` | PDP still displays unbranded AI demo images (`hero-chocolate.jpg`, `flavour-kesar-elaichi.jpg`, etc.) and `"Official packaging photography pending client delivery"` overlay banners despite official `Product_01` / `Product_02` images now existing. |
| **Medium** | `client/public/images/editorial/` | Official packshots were saved with `.jpeg.jpeg` double extensions (`Product_01.jpeg.jpeg`, `Product_02.jpeg.jpeg`) rather than `.webp` or clean kebab-case names (`product-kesar-elaichi.jpeg`, `product-chocolate.jpeg`). |
| **Medium** | `ProductDetailView.tsx` / `ProductGallery.tsx` | At `768x1024` tablet, unconstrained single-column `aspect-[4/4.2]` image height (`740 px`) occupies 72.3% of viewport height and pushes title, price, flavour selector, and Add to Cart completely below the fold. |
| **Medium** | `ProductGallery.tsx` | On `390x844` mobile, thumbnail overlay bars cover ~30.6% of the `76.8 px` square thumbnails and truncate all 4 labels; similarly, bottom main-stage overlay bars would obscure official packshot weight/product copy if left enabled. |
| **Low** | `AddToCartControls.tsx` | On `390 px` mobile, inline `flex-wrap` next to the quantity stepper forces `"Add Chocolate to Cart"` onto 2 lines inside a `48 px` button. |
| **Low** | `ProductGallery.tsx` | No `onError` image fallback handler if an external Cloudinary image fails to load. |
| **Info** | `AddToCartControls.tsx` / `cartUtils.ts` | `"Add to Cart"` button is intentionally enabled while `sellingPrice` and `stockQuantity` are `"pending_confirmation"` (checkout blocks unconfirmed pricing later); confirm whether client wants CTA enabled or gated on PDP when selling price is pending. |

---

## 10. Recommended Implementation Plan for the Next Phase

1. **Clarify / Standardize Official Packshot Filenames (With Approval):**
   - Confirm whether to keep `Product_01.jpeg.jpeg` / `Product_02.jpeg.jpeg` paths directly or copy/rename cleanly to kebab-case inside `client/public/images/editorial/` (e.g., `pdp-kesar-elaichi-pack.jpg`, `pdp-chocolate-pack.jpg`) alongside `mediaSlots.ts`.
2. **Extend `mediaSlots.ts` With Flavour-Specific PDP Gallery Resolver:**
   - Keep `EDITORIAL_MEDIA_SLOTS` backward compatible for `/shop` and `/cart` (or update `resolveVariantEditorialImage` if approved for `/shop` & `/cart` too — separate decision!).
   - Add `resolvePdpFallbackGallery(selectedVariant)` returning clean `ProductImage[]` objects:
     - Slide 1: `Product_02.jpeg.jpeg` (Chocolate) or `Product_01.jpeg.jpeg` (Kesar Elaichi)
     - Slide 2: `daily-protein-chocolate-02.jpg` (Chocolate) or `daily-protein-kesar-elaichi-03.jpg` (Kesar Elaichi)
     - Slide 3: `preparation-step-02.jpg` (or `flavour-showcase.jpg`)
     - Slide 4: `ingredient-showcase.jpg`
3. **Unify & Clean Up `ProductGallery.tsx` Rendering:**
   - Render official local packshots (`Product_01` / `Product_02`) and shared landscape secondary slides (`ingredient-showcase.jpg`, `flavour-showcase.jpg`) using **`object-contain` on `bg-light`** (no dark gradient overlays, no `"pending client delivery"` bottom bars covering packaging text).
   - Keep clean flavour/pack pill indicator *outside* or lightly positioned in top corner only if helpful, and remove truncated bottom overlay text inside `grid-cols-4` thumbnails (use crisp `border-navy ring-2` active highlight + `aria-label` + clean `sr-only` or optional subtle caption below gallery).
   - Add safe `onError` state fallback in `ProductGallery.tsx`.
4. **Fix Tablet & Mobile Product Section Proportions:**
   - Constrain gallery container width on tablet (`max-w-[540px] mx-auto lg:max-w-none`) so tablet (`768px`) keeps product title, MRP, and flavour selector much higher toward the fold.
   - Allow CTA in `AddToCartControls.tsx` to wrap cleanly full-width below the stepper on very narrow mobile screens (`flex-col min-[430px]:flex-row`) so `"Add {Flavour} to Cart"` stays on one crisp line.
5. **Verify Across Viewports:**
   - Test Chocolate & Kesar Elaichi switching, Cloudinary precedence mock, mobile/tablet/desktop layout bounds, lint, type-check, unit tests, and Next.js production build.
