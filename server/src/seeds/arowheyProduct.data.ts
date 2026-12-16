import { IProduct, IProductVariant } from "../models";

export const AROWHEY_PRODUCT_DATA: IProduct = {
  name: "AROWHEY++ Sugar-Free Whey Protein Powder",
  slug: "arowhey-sugar-free-whey-protein-powder",
  brand: "AROWHEY++",
  category: "Health & Nutrition – Protein Supplement",
  tagline: "AROWHEY++ – Protein for Every Body.",
  description: [
    "AROWHEY++ is a pre-digested whey protein supplement designed to support everyday protein intake, muscle health, recovery and nutritional needs.",
    "Made with 80% concentrated whey protein, it features enhanced pepsin to support protein digestion and absorption. AROWHEY++ provides 9 essential amino acids along with essential vitamins and minerals, including calcium, vitamin D and zinc.",
    "Its sugar-free and sweetener-free formulation makes it a convenient addition to everyday nutrition. With easy-to-carry, single-serving sachets, AROWHEY++ makes including protein in your daily routine simple and convenient.",
    "Whether you are looking to support muscle recovery, maintain muscle health, support growing years or meet everyday nutritional needs, AROWHEY++ offers convenient protein nutrition.",
  ].join("\n\n"),
  productTypes: [
    "80% Concentrated Whey Protein",
    "Pre-Digested Whey Protein",
    "Whey Protein Supplement",
    "Dietary Health Supplement",
  ],
  features: [
    "80% Concentrated Whey Protein",
    "Pre-Digested Whey Protein",
    "Enhanced Pepsin for Improved Protein Digestion & Absorption",
    "9 Essential Amino Acids",
    "Essential Vitamins & Minerals",
    "Sugar-Free",
    "Sweetener-Free",
    "Convenient Single-Serving Sachets",
    "Easy to Carry and Prepare",
    "Gold-Standard Whey Protein Nutrition",
  ],
  benefits: [
    {
      title: "Supports Muscle Recovery",
      description: "Provides 13.33 g of whey protein per serving to support muscle recovery.",
    },
    {
      title: "Supports Muscle Health",
      description: "Provides protein to help maintain and support muscle health.",
    },
    {
      title: "Supports Children's Growth",
      description:
        "Protein contributes to normal growth and development as part of a balanced diet.",
    },
    {
      title: "Supports Growth & Development with Zinc",
      description:
        "Zinc contributes to normal growth and development. It is an important mineral for growing children.",
    },
    {
      title: "Supports Nutritional Needs During Recovery",
      description:
        "Helps supplement daily protein intake as part of nutritional support during recovery.",
    },
    {
      title: "Supports Energy Metabolism",
      description: "Essential B vitamins help support normal energy metabolism.",
    },
    {
      title: "Supports Strong Bones",
      description: "Calcium and vitamin D contribute to maintaining normal bone health.",
    },
    {
      title: "Everyday Nutritional Support",
      description:
        "Provides 9 essential amino acids, vitamins and minerals to complement daily nutritional needs.",
    },
  ],
  nutritionalInfo: {
    servingSize: { value: 33.3, unit: "g" },
    rdaNote:
      "RDA values are calculated as per ICMR guidelines. Values are transcribed from the supplied product label.",
    macronutrients: [
      {
        name: "Total Energy",
        per100g: { value: 165, unit: "kcal" },
        perServing: { value: 55, unit: "kcal" },
      },
      {
        name: "Total Fat",
        per100g: { value: 0, unit: "g" },
        perServing: { value: 0, unit: "g" },
      },
      {
        name: "Total Carbohydrate",
        per100g: { value: 1.8, unit: "g" },
        perServing: { value: 0.6, unit: "g" },
      },
      {
        name: "Sugar",
        per100g: { value: 0, unit: "g" },
        perServing: { value: 0, unit: "g" },
      },
      {
        name: "Dietary Fibre",
        per100g: { value: 2, unit: "g" },
        perServing: { value: 0.67, unit: "g" },
      },
      {
        name: "Whey Protein (80%)",
        per100g: { value: 40, unit: "g" },
        perServing: { value: 13.33, unit: "g" },
      },
    ],
    vitamins: [
      {
        name: "Vitamin A",
        per100g: { value: 1850, unit: "mcg" },
        perServing: { value: 616, unit: "mcg" },
      },
      {
        name: "Vitamin B3 (Niacinamide)",
        per100g: { value: 50, unit: "mg" },
        perServing: { value: 16.67, unit: "mg" },
      },
      {
        name: "Vitamin B2",
        per100g: { value: 4.5, unit: "mg" },
        perServing: { value: 1.5, unit: "mg" },
      },
      {
        name: "Vitamin B1",
        per100g: { value: 3, unit: "mg" },
        perServing: { value: 1, unit: "mg" },
      },
      {
        name: "Vitamin B6",
        per100g: { value: 1.6, unit: "mg" },
        perServing: { value: 0.53, unit: "mg" },
      },
      {
        name: "Folic Acid",
        per100g: { value: 1.6, unit: "mg" },
        perServing: { value: 0.53, unit: "mg" },
      },
      {
        name: "Vitamin B12",
        per100g: { value: 1.6, unit: "mcg" },
        perServing: { value: 0.53, unit: "mcg" },
      },
      {
        name: "Vitamin C",
        per100g: { value: 83, unit: "mg" },
        perServing: { value: 27.67, unit: "mg" },
      },
      {
        name: "Vitamin D",
        per100g: { value: 8.32, unit: "mcg" },
        perServing: { value: 2.77, unit: "mcg" },
      },
    ],
    essentialMinerals: [
      {
        name: "Tri Calcium Phosphate",
        per100g: { value: 860, unit: "mg" },
        perServing: { value: 286.67, unit: "mg" },
      },
      {
        name: "Chloride",
        per100g: { value: 226, unit: "mg" },
        perServing: { value: 75.33, unit: "mg" },
      },
      {
        name: "Magnesium Sulphate",
        per100g: { value: 30, unit: "mg" },
        perServing: { value: 10, unit: "mg" },
      },
      {
        name: "Cupric Sulphate",
        per100g: { value: 6.66, unit: "mg" },
        perServing: { value: 2.22, unit: "mg" },
      },
      {
        name: "Ferrous Fumarate",
        per100g: { value: 5.6, unit: "mg" },
        perServing: { value: 1.87, unit: "mg" },
      },
      {
        name: "Zinc Sulphate",
        per100g: { value: 2.5, unit: "mg" },
        perServing: { value: 0.83, unit: "mg" },
      },
      {
        name: "Manganese Sulphate",
        per100g: { value: 1, unit: "mg" },
        perServing: { value: 0.33, unit: "mg" },
      },
      {
        name: "Potassium",
        per100g: { value: 250, unit: "mg" },
        perServing: { value: 83.33, unit: "mg" },
      },
      {
        name: "Sodium",
        per100g: { value: 150, unit: "mg" },
        perServing: { value: 50, unit: "mg" },
      },
    ],
    otherComponents: [
      {
        name: "Pepsin",
        per100g: { value: 15, unit: "mg" },
        perServing: { value: 5, unit: "mg" },
      },
      {
        name: "Colostrum",
        per100g: { value: 50, unit: "mg" },
        perServing: { value: 16.67, unit: "mg" },
      },
    ],
  },
  ingredients: {
    items: [
      "Whey Protein (80%)",
      "Essential Amino Acids",
      "Pepsin",
      "Colostrum",
      "Vitamin A",
      "Vitamin B1",
      "Vitamin B2",
      "Vitamin B3 (Niacinamide)",
      "Vitamin B6",
      "Folic Acid",
      "Vitamin B12",
      "Vitamin C",
      "Vitamin D",
      "Tri Calcium Phosphate",
      "Chloride",
      "Magnesium Sulphate",
      "Cupric Sulphate",
      "Ferrous Fumarate",
      "Zinc Sulphate",
      "Manganese Sulphate",
      "Potassium",
      "Sodium",
      "Excipients (Q.S.)",
    ],
    additionalNote: "Whey is the source of 9 essential amino acids.",
  },
  servingRecommendations: {
    recommendedUsage:
      "Consume 1–2 servings daily or as directed by a healthcare professional, subject to the approved product directions.",
    servingSizeNote: "One sachet (33.3 g) per serving.",
  },
  ageSuitability: {
    suggestedWebsiteCategory: "Adults (18+)",
    adultsGuidance:
      "Suitable for adults looking to supplement their daily protein intake and support everyday nutritional needs as part of a balanced diet.",
    childrenGuidance:
      "For children below 18 years, consumption should be considered only after consulting a paediatrician or qualified healthcare professional.",
    recoveryGuidance:
      "For individuals recovering from illness, consult a healthcare professional before use.",
  },
  certificationsAndManufacturer: {
    fssaiLicenseNumber: "10821999000478",
    marketedBy: "Arosa Biotech Private Limited",
    manufacturedBy: "Srijan Lifesciences Pvt. Ltd.",
    productType: "Dietary Health Supplement",
  },
  preparationInstructions: [
    "Take one sachet (33.3 g) of AROWHEY++ per serving.",
    "Consume 1–2 servings daily.",
    "Mix with warm or plain water or milk, as preferred.",
    "Stir or shake thoroughly until completely dissolved.",
    "Enjoy as part of your daily nutrition routine.",
  ],
  storageInstructions: [
    "Store in a cool and dry place.",
    "Keep away from direct sunlight.",
    "Keep the sachets sealed until use.",
    "Keep out of reach of children.",
  ],
  safetyInformation: [
    "Dietary Health Supplement, Not for Medicinal Use.",
    "Not intended to diagnose, treat, cure or prevent any disease.",
    "Do not exceed the recommended daily usage.",
    "Use as part of a balanced diet and healthy lifestyle.",
    "Consult a healthcare professional for personalised usage recommendations.",
  ],
  images: [],
  seo: {
    title: "AROWHEY++ Sugar-Free Whey Protein Powder | Arosa Biotech",
    description:
      "AROWHEY++ is a pre-digested 80% concentrated whey protein supplement with enhanced pepsin, 9 essential amino acids, vitamins, and minerals.",
    keywords: [
      "AROWHEY++",
      "AROWHEY++ Sugar-Free Whey Protein Powder",
      "Whey Protein Supplement",
      "Arosa Biotech",
    ],
  },
  isPublished: true,
  isActive: true,
};

export type ArowheyVariantSeedInput = Omit<IProductVariant, "productId">;

export const AROWHEY_VARIANTS_DATA: ArowheyVariantSeedInput[] = [
  {
    flavour: "Chocolate",
    slug: "chocolate",
    sku: null,
    skuStatus: "pending_confirmation",
    netWeight: { value: 300, unit: "g" },
    packaging: {
      sachetCount: 9,
      sachetWeightGrams: 33.3,
      description: "9 individual sachets",
    },
    mrp: 1312.5,
    currency: "INR",
    sellingPrice: null,
    discountedPrice: null,
    pricingStatus: "pending_confirmation",
    stockQuantity: null,
    availabilityStatus: "pending_confirmation",
    images: [],
    isActive: true,
    sortOrder: 1,
  },
  {
    flavour: "Kesar Elaichi",
    slug: "kesar-elaichi",
    sku: null,
    skuStatus: "pending_confirmation",
    netWeight: { value: 300, unit: "g" },
    packaging: {
      sachetCount: 9,
      sachetWeightGrams: 33.3,
      description: "9 individual sachets",
    },
    mrp: 1312.5,
    currency: "INR",
    sellingPrice: null,
    discountedPrice: null,
    pricingStatus: "pending_confirmation",
    stockQuantity: null,
    availabilityStatus: "pending_confirmation",
    images: [],
    isActive: true,
    sortOrder: 2,
  },
];
