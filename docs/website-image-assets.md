# AROWHEY++ Website Image Asset Manifest

Status: **Organised — Pending Approval Before Homepage Integration**  
Existing Image Directory: `client/public/images/editorial/` (public URL prefix: `/images/editorial/`)  
Source Archive: `Website.zip` (`Website/` extracted directory in project root)

All 10 supplied official AROWHEY++ visuals were individually inspected for subject, composition, dimensions, and aspect ratio, then placed byte-for-byte inside the existing `client/public/images/editorial/` directory using descriptive, lowercase, kebab-case filenames.

> **Preservation & Scope Notes:**
> - Zero existing demo/editorial assets in `client/public/images/editorial/` were modified, overwritten, or deleted.
> - Zero new folders were created inside `client/public/images/`.
> - Zero source files, `mediaSlots.ts` mappings, CSS tokens, or Cloudinary settings were modified.
> - Original formats (`.png` / `.jpg`), resolutions, and byte sizes were preserved cleanly.

---

## 1. New Branded Assets Added (`10` Files)

| # | Original Filename (`Website/`) | New Filename (`client/public/images/editorial/`) | Web Path | Dimensions (px) | Aspect Ratio | Format | Size (Bytes) | Visual Description | Intended Homepage Usage |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `Hero_Section 1521 826.png` | `homepage-hero-banner.png` | `/images/editorial/homepage-hero-banner.png` | `1521 x 826` | `1.841` (Landscape) | PNG | `835,620` | Wide studio hero composition with soft Ice Blue/white negative space on the left and both AROWHEY++ Kesar Elaichi & Chocolate 300g boxes and 33g sachets positioned on the right. | Hero Section (`HeroSection.tsx` — left text overlay, right packshot alignment) |
| 2 | `Every Day Protin right side image 760 759.jpg` | `everyday-protein.jpg` | `/images/editorial/everyday-protein.jpg` | `760 x 759` | `1.001` (Square) | JPEG | `151,549` | Hand tilting an opened AROWHEY++ Chocolate 33g sachet to pour whey protein powder into a glass of milk on a marble counter with dark chocolate pieces. | Everyday Protein Nutrition right column (`BenefitsSplitSection.tsx` Section 3) |
| 3 | `A Better daily protin long image 376 914.jpg` | `daily-protein-lifestyle-01.jpg` | `/images/editorial/daily-protein-lifestyle-01.jpg` | `376 x 914` | `0.411` (Tall Portrait) | JPEG | `152,851` | Tall multi-generation family lifestyle scene (grandfather, mother, and boy smiling with glasses of prepared protein drink on a bright sofa) with both Kesar Elaichi & Chocolate 300g packs, saffron, cardamom, and chocolate on the foreground table. | A Better Daily Protein Ritual left tall column (`BenefitsSplitSection.tsx` Section 4) |
| 4 | `A Better daily protin long image 376 453.jpg` | `daily-protein-chocolate-02.jpg` | `/images/editorial/daily-protein-chocolate-02.jpg` | `1128 x 1359` | `0.830` (Portrait) | JPEG | `447,246` | Standing AROWHEY++ Chocolate 33g sachet beside a full glass of blended chocolate whey shake, chocolate squares, and a spoon on a marble counter. | A Better Daily Protein Ritual top-right image tile (`BenefitsSplitSection.tsx` Section 4) |
| 5 | `A Better daily protin long image 376 453_02.jpg` | `daily-protein-kesar-elaichi-03.jpg` | `/images/editorial/daily-protein-kesar-elaichi-03.jpg` | `1504 x 1812` | `0.830` (Portrait) | JPEG | `743,877` | Two hands holding an opened AROWHEY++ Kesar Elaichi 33g sachet over a glass of milk with saffron strands in a wooden bowl and green cardamom pods on a marble counter. | A Better Daily Protein Ritual bottom-right image tile (`BenefitsSplitSection.tsx` Section 4) |
| 6 | `Step section Images step 01 252 252.jpg` | `preparation-step-01.jpg` | `/images/editorial/preparation-step-01.jpg` | `1008 x 1008` | `1.000` (Square) | JPEG | `280,406` | Hand holding a glass of steaming warm milk beside a standing AROWHEY++ Chocolate 33g sachet and dark chocolate chunks on a bright counter. | How to Prepare Step 1 (`PreparationShowcase.tsx`) |
| 7 | `Step section Images step 02 252 252.jpg` | `preparation-step-02.jpg` | `/images/editorial/preparation-step-02.jpg` | `1008 x 1008` | `1.000` (Square) | JPEG | `247,840` | Hand tilting an opened AROWHEY++ Chocolate 33g sachet to pour whey powder into a glass of milk in a sunlit kitchen. | How to Prepare Step 2 (`PreparationShowcase.tsx`) |
| 8 | `Step section Images step 03 252 252.jpg` | `preparation-step-03.jpg` | `/images/editorial/preparation-step-03.jpg` | `1008 x 1008` | `1.000` (Square) | JPEG | `318,497` | Hand stirring a full glass of blended chocolate whey shake with a spoon beside a standing AROWHEY++ Chocolate 33g sachet. | How to Prepare Step 3 (`PreparationShowcase.tsx`) |
| 9 | `Flavour_Showcase Section 1521  907.jpg` | `flavour-showcase.jpg` | `/images/editorial/flavour-showcase.jpg` | `2130 x 1270` | `1.677` (Landscape) | JPEG | `783,300` | Wide studio showcase of both Chocolate and Kesar Elaichi 300g boxes paired with glasses of chocolate shake, golden saffron drink, chocolate squares, cardamom pods, and saffron on the left, with clean Ice Blue space on the right. | Flavour Showcase backdrop (`FlavourShowcase.tsx` — left imagery, right text/tabs overlay) |
| 10 | `Ingedrient 152 725.jpg` | `ingredient-showcase.jpg` | `/images/editorial/ingredient-showcase.jpg` | `2130 x 1015` | `2.099` (Wide Landscape) | JPEG | `693,357` | Wide product-and-ingredient visual featuring both Chocolate and Kesar Elaichi 300g boxes surrounded by ingredient spheres (dark chocolate, almonds, milk splash, saffron strands, cardamom pods, and whey powder) on the left, with Ice Blue space on the right. | Complete Nutrition Overview backdrop (`NutritionSpotlightSection.tsx` — left imagery, right heading/tabs overlay) |

---

## 2. Existing Demo Assets Retained Untouched (`7` Files)

All existing unbranded editorial files referenced by `client/src/lib/mediaSlots.ts` remain untouched in `client/public/images/editorial/`:

- `client/public/images/editorial/hero-chocolate.jpg`
- `client/public/images/editorial/flavour-kesar-elaichi.jpg`
- `client/public/images/editorial/ingredients-flatlay.jpg`
- `client/public/images/editorial/benefits-ritual.jpg`
- `client/public/images/editorial/prep-step-1.jpg`
- `client/public/images/editorial/prep-step-2.jpg`
- `client/public/images/editorial/prep-step-3.jpg`

---

## 3. Technical Notes Observed During Inspection

- **Resolution Note for `daily-protein-lifestyle-01.jpg`:** This image is `376 x 914` (`152,851` bytes), whereas the two companion tiles in Section 4 are higher resolution (`1128 x 1359` and `1504 x 1812`). On larger split-column desktop viewports (`lg:min-h-[560px]` at ~25vw–35vw width), a `376px`-wide image fits narrow portrait columns cleanly (`25vw` of `1440px` is `360px`), though at `1024px–1279px` tablet widths (`50vw` = `384px–639px`), mild upscaling can occur if stretched wider than `376px`.
- **Single Hero & Shared Flavour Showcase Note:** `homepage-hero-banner.png` and `flavour-showcase.jpg` each display **both** Chocolate and Kesar Elaichi packs together cleanly, whereas [FlavourShowcase.tsx](file:///c:/Projects/arowhey-protein-ecommerce/client/src/components/home/FlavourShowcase.tsx) currently switches between separate variant backdrops and mirrors (`-scale-x-100`) Chocolate images; when integration is approved later, horizontal flipping (`-scale-x-100`) should **not** be applied to `flavour-showcase.jpg` because the packaging has legible brand typography.
- **No Code Changes Made:** Integration into [mediaSlots.ts](file:///c:/Projects/arowhey-protein-ecommerce/client/src/lib/mediaSlots.ts) and homepage components awaits explicit approval.
