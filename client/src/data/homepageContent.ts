export interface HomepageBenefitItem {
  title: string;
  description: string;
}

export interface HomepageTargetedItem {
  number: string;
  title: string;
  description: string;
}

export interface HomepageFormulationPillar {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  rings: [string, string, string];
}

export interface HomepagePreparationStep {
  stepTitle: string;
  description: string;
}

export interface HomepageFlavourContent {
  slugMatch: string;
  heading: string;
  paragraphs: string[];
  details: Array<{ label: string; value: string }>;
  ctaLabel: string;
}

export interface HomepageMacroRow {
  component: string;
  per100g: string;
  per33g: string;
}

export interface HomepageServingNutrientRow {
  name: string;
  perServing: string;
}

export interface HomepageFaqItem {
  number: string;
  question: string;
  answer: string;
}

export const HOMEPAGE_CONTENT = {
  seo: {
    title: "AROWHEY++ Sugar-Free Whey Protein Powder | Arosa Biotech",
    description:
      "Make everyday nutrition simple with AROWHEY++ Concentrated Whey Protein with Amino Acid. Each 33.3g serving provides 13.33g of whey protein, sourced from an 80% concentrated whey protein ingredient, along with 9 essential amino acids, vitamins and minerals.",
  },
  announcementBar: {
    prefix:
      "AROWHEY++ Sugar-Free & Sweetener-Free Whey Protein Powder | 300g Pack | 9 Single-Serving Sachets | ",
    linkLabel: "Explore 2 Flavours",
  },
  hero: {
    smallHeading: "PROTEIN FOR EVERY BODY",
    heading: "AROWHEY++ Sugar-Free Whey Protein Powder",
    paragraphs: [
      "Make everyday nutrition simple with AROWHEY++ Concentrated Whey Protein with Amino Acid. Each 33.3g serving provides 13.33g of whey protein, sourced from an 80% concentrated whey protein ingredient, along with 9 essential amino acids, vitamins and minerals.",
      "Built around quality whey protein nutrition, AROWHEY++ offers a convenient way to complement your daily nutritional routine.",
      "Designed for convenient daily nutrition, AROWHEY++ comes in individual sachets with a sugar-free and sweetener-free formulation.",
    ],
    primaryCta: "Explore AROWHEY++",
    secondaryCta: "Shop Now",
    highlights: "300g Pack | 9 Individual Sachets | 13.33g Protein Per Serving",
  },
  everydayNutrition: {
    smallHeading: "HEALTH & NUTRITION – PROTEIN SUPPLEMENT",
    heading: "Everyday Protein Nutrition, Made Simple",
    paragraphs: [
      "AROWHEY++ is a concentrated whey protein supplement designed to complement your daily nutritional routine. Each serving combines whey protein with 9 essential amino acids, selected vitamins, minerals and other nutritional components.",
      "With 13.33g of whey protein in every 33.3g sachet, AROWHEY++ offers a convenient way to include protein in your everyday diet.",
      "Its sugar-free and sweetener-free formulation makes it a suitable option for those looking for a protein supplement without added sugar or sweeteners.",
      "Whether you are maintaining an active lifestyle or looking to complement your daily protein intake, AROWHEY++ makes everyday nutrition convenient.",
    ],
    highlights: [
      "80% Concentrated Whey Protein Ingredient",
      "13.33g Whey Protein Per Serving",
      "9 Essential Amino Acids",
      "Essential Vitamins and Minerals",
      "Sugar-Free Formulation",
      "Sweetener-Free Formulation",
      "Convenient Single-Serving Sachets",
    ],
    ctaLabel: "Explore Full Details",
  },
  dailyRitual: {
    heading: "A Better Daily Protein Ritual with AROWHEY++",
    paragraphs: [
      "Good nutrition starts with consistent everyday habits. AROWHEY++ combines concentrated whey protein, essential amino acids, vitamins and minerals in a convenient single-serving format.",
      "Make it part of your daily nutritional routine and complement your balanced diet with convenient protein nutrition.",
    ],
    benefits: [
      {
        title: "Supports Muscle Health",
        description:
          "Protein contributes to the maintenance of muscle mass and supports normal muscle function.",
      },
      {
        title: "Complements Muscle Recovery Nutrition",
        description:
          "Provides 13.33g of whey protein per serving to complement protein intake as part of an active lifestyle.",
      },
      {
        title: "Essential Amino Acid Nutrition",
        description:
          "Whey serves as a source of 9 essential amino acids that the body needs through dietary intake.",
      },
      {
        title: "Supports Normal Growth and Development",
        description:
          "Protein and selected minerals contribute to normal growth and development as part of a balanced diet.",
      },
      {
        title: "Supports Everyday Nutritional Requirements",
        description:
          "Includes selected vitamins and minerals to complement daily nutritional intake.",
      },
    ] satisfies HomepageBenefitItem[],
    ctaLabel: "Discover AROWHEY++",
  },
  targetedNutrition: {
    smallHeading: "SUPPLIED BENEFITS & FEATURES",
    heading: "Targeted Nutrition Across Every Serving",
    description:
      "Every serving of AROWHEY++ combines whey protein, essential amino acids, vitamins and minerals to complement your everyday nutritional requirements.",
    items: [
      {
        number: "01",
        title: "Whey Protein Nutrition",
        description: "Provides 13.33g of whey protein per 33.3g serving.",
      },
      {
        number: "02",
        title: "9 Essential Amino Acids",
        description: "Whey serves as a source of 9 essential amino acids.",
      },
      {
        number: "03",
        title: "Vitamin A",
        description: "Provides 610 mcg of Vitamin A per serving.",
      },
      {
        number: "04",
        title: "Vitamin B3",
        description: "Provides 16.67mg of Vitamin B3 per serving.",
      },
      {
        number: "05",
        title: "Vitamin B2",
        description: "Provides 1.50mg of Vitamin B2 per serving.",
      },
      {
        number: "06",
        title: "Vitamin B6",
        description: "Provides 0.53mg of Vitamin B6 per serving.",
      },
      {
        number: "07",
        title: "Vitamin C",
        description: "Provides 27.67mg of Vitamin C per serving.",
      },
      {
        number: "08",
        title: "Essential Minerals",
        description:
          "Includes calcium, chloride, magnesium, zinc, iron, manganese, potassium and sodium.",
      },
    ] satisfies HomepageTargetedItem[],
  },
  formulation: {
    smallHeading: "PRODUCT FORMULATION",
    heading: "Gold Standard Whey Protein Nutrition with Essential Nutrients",
    paragraphs: [
      "AROWHEY++ brings together concentrated whey protein, 9 essential amino acids, selected vitamins and minerals in a convenient dietary supplement.",
      "Every 33.3g serving delivers 13.33g of whey protein, making it a convenient addition to your everyday nutritional routine.",
    ],
    pillars: [
      {
        id: "whey",
        tabLabel: "Concentrated Whey Protein",
        title: "Concentrated Whey Protein",
        description:
          "Made with an 80% concentrated whey protein ingredient, providing 13.33g of whey protein per serving in the finished product.",
        rings: ["80% CONCENTRATED WHEY", "13.33g PROTEIN", "9 AMINO ACIDS"],
      },
      {
        id: "amino",
        tabLabel: "9 Essential Amino Acids",
        title: "9 Essential Amino Acids",
        description: "Whey serves as a source of 9 essential amino acids.",
        rings: ["9 ESSENTIAL AMINOS", "WHEY PROTEIN", "DAILY NUTRITION"],
      },
      {
        id: "vitamins-minerals",
        tabLabel: "Vitamins & Minerals",
        title: "Essential Vitamins",
        description:
          "Contains Vitamin A, Vitamin B1, Vitamin B2, Vitamin B3, Vitamin B6, Vitamin B12, Folic Acid, Vitamin C and Vitamin D.",
        rings: ["9 VITAMINS", "ESSENTIAL MINERALS", "PEPSIN & COLOSTRUM"],
      },
      {
        id: "minerals",
        tabLabel: "Essential Minerals",
        title: "Essential Minerals",
        description:
          "Includes tricalcium phosphate, chloride, magnesium sulphate, cupric sulphate, ferrous fumarate, zinc sulphate, manganese sulphate, potassium and sodium.",
        rings: ["TRICALCIUM PHOSPHATE", "ZINC & MAGNESIUM", "POTASSIUM & SODIUM"],
      },
      {
        id: "pepsin-colostrum",
        tabLabel: "Pepsin & Colostrum",
        title: "Pepsin and Colostrum",
        description:
          "The nutritional composition panel also lists pepsin and colostrum as additional components.",
        rings: ["PEPSIN 5mg", "COLOSTRUM 16.67mg", "NUTRITION PANEL"],
      },
      {
        id: "sugar-free",
        tabLabel: "Sugar-Free & Sweetener-Free",
        title: "Sugar-Free and Sweetener-Free",
        description:
          "Formulated and marketed as sugar-free and sweetener-free, as stated on the product packaging.",
        rings: ["0g SUGAR", "SWEETENER-FREE", "9 × 33.3g SACHETS"],
      },
      {
        id: "sachets",
        tabLabel: "Convenient Sachet Format",
        title: "Convenient Sachet Format",
        description:
          "Each 300g pack contains 9 individual sachets, making daily preparation and portioning convenient.",
        rings: ["300g PACK", "9 SACHETS", "33.3g SERVING"],
      },
    ] satisfies HomepageFormulationPillar[],
    ctaLabel: "Explore the Complete Formula",
  },
  preparation: {
    heading: "Three Simple Steps to Prepare Your AROWHEY++",
    intro:
      "Enjoy convenient protein nutrition with individual AROWHEY++ sachets. Each sachet contains approximately 33.3g of powder.",
    steps: [
      {
        stepTitle: "Step 1: Take a Glass or Mug",
        description: "Take a glass or mug and add lukewarm milk or water.",
      },
      {
        stepTitle: "Step 2: Empty One Sachet",
        description:
          "Open one AROWHEY++ sachet and empty its contents into the glass or mug.",
      },
      {
        stepTitle: "Step 3: Mix and Enjoy",
        description: "Stir thoroughly until the powder is properly mixed.",
      },
    ] satisfies HomepagePreparationStep[],
    usageLabel: "Usage Information:",
    usageText:
      "The product packaging recommends 1–2 servings daily or as directed by a healthcare professional.",
    ctaLabel: "View Preparation Instructions",
  },
  flavours: {
    smallHeading: "TWO FLAVOURS. ONE DAILY NUTRITION ROUTINE.",
    heading: "A Flavour for Your Daily Routine",
    paragraphs: [
      "Enjoy AROWHEY++ in two flavour options: Chocolate and Kesar Elaichi.",
      "Choose your preferred flavour and enjoy the convenience of individual whey protein sachets as part of your everyday nutritional routine.",
    ],
    variants: [
      {
        slugMatch: "chocolate",
        heading: "Chocolate Whey Protein Powder",
        paragraphs: [
          "Enjoy the familiar taste of chocolate with AROWHEY++ Chocolate Whey Protein.",
          "A convenient single-serving whey protein supplement designed to complement your daily protein intake.",
        ],
        details: [
          { label: "Flavour", value: "Chocolate" },
          { label: "Pack Size", value: "300g" },
          { label: "Servings", value: "9 Individual Sachets" },
          { label: "Serving Size", value: "33.3g" },
          { label: "Whey Protein", value: "13.33g Per Serving" },
          { label: "Formulation", value: "Sugar-Free and Sweetener-Free" },
        ],
        ctaLabel: "Explore Chocolate",
      },
      {
        slugMatch: "kesar",
        heading: "Kesar Elaichi Whey Protein",
        paragraphs: [
          "Bring a traditional Indian flavour to your daily protein routine with AROWHEY++ Kesar Elaichi.",
          "Enjoy a familiar flavour profile in a convenient whey protein sachet format.",
        ],
        details: [
          { label: "Flavour", value: "Kesar Elaichi" },
          { label: "Pack Size", value: "300g" },
          { label: "Servings", value: "9 Individual Sachets" },
          { label: "Serving Size", value: "33.3g" },
          { label: "Whey Protein", value: "13.33g Per Serving" },
          { label: "Formulation", value: "Sugar-Free and Sweetener-Free" },
        ],
        ctaLabel: "Explore Kesar Elaichi",
      },
    ] satisfies HomepageFlavourContent[],
  },
  nutritionOverview: {
    smallHeading: "TRANSPARENT NUTRITION LABEL",
    heading: "Complete Nutrition Per Serving and Per 100g",
    paragraphs: [
      "We believe informed nutritional choices begin with transparent product information. Explore the nutritional composition of AROWHEY++ and understand what each serving provides.",
      "Each 300g pack contains 9 individual sachets, with approximately 33.3g per serving.",
    ],
    statsHeading: "Key Nutritional Information",
    stats: [
      { value: "165 kcal", label: "Energy Per 100g" },
      { value: "55 kcal", label: "Energy Per Serving" },
      { value: "13.33g", label: "Whey Protein Per Serving" },
      { value: "0g", label: "Sugar Per Serving" },
      { value: "0g", label: "Total Fat Per Serving" },
      { value: "0.60g", label: "Carbohydrates Per Serving" },
      { value: "0.67g", label: "Dietary Fibre Per Serving" },
      { value: "33.3g", label: "Serving Size" },
    ],
    ctaLabel: "View Complete Nutrition Facts",
  },
  nutritionTables: {
    smallHeading: "NUTRITION FACTS",
    heading: "Macronutrients, Vitamins, Minerals and Other Components",
    description:
      "Discover the nutritional composition of AROWHEY++ through its detailed product nutrition information.",
    macronutrients: [
      { component: "Total Energy", per100g: "165 kcal", per33g: "55 kcal" },
      { component: "Total Fat", per100g: "0g", per33g: "0g" },
      { component: "Total Carbohydrate", per100g: "1.80g", per33g: "0.60g" },
      { component: "Sugar", per100g: "0g", per33g: "0g" },
      { component: "Dietary Fibre", per100g: "2.00g", per33g: "0.67g" },
      { component: "Whey Protein", per100g: "40g", per33g: "13.33g" },
    ] satisfies HomepageMacroRow[],
    vitamins: [
      { name: "Vitamin A", perServing: "610 mcg" },
      { name: "Vitamin B3 (Niacinamide)", perServing: "16.67mg" },
      { name: "Vitamin B2", perServing: "1.50mg" },
      { name: "Vitamin B1", perServing: "1.00mg" },
      { name: "Vitamin B6", perServing: "0.53mg" },
      { name: "Folic Acid", perServing: "0.22mg" },
      { name: "Vitamin B12", perServing: "0.53 mcg" },
      { name: "Vitamin C", perServing: "27.67mg" },
      { name: "Vitamin D", perServing: "2.77 mcg" },
    ] satisfies HomepageServingNutrientRow[],
    minerals: [
      { name: "Tricalcium Phosphate", perServing: "286.67mg" },
      { name: "Chloride", perServing: "75.33mg" },
      { name: "Magnesium Sulphate", perServing: "10mg" },
      { name: "Cupric Sulphate", perServing: "2.22mg" },
      { name: "Ferrous Fumarate", perServing: "1.87mg" },
      { name: "Zinc Sulphate", perServing: "0.83mg" },
      { name: "Manganese Sulphate", perServing: "0.33mg" },
      { name: "Potassium", perServing: "83.33mg" },
      { name: "Sodium", perServing: "50mg" },
    ] satisfies HomepageServingNutrientRow[],
    otherComponents: [
      { name: "Pepsin", perServing: "5mg" },
      { name: "Colostrum", perServing: "16.67mg" },
    ] satisfies HomepageServingNutrientRow[],
    noteLabel: "Nutritional Note:",
    note: "Values are transcribed from the supplied product packaging. %RDA values are calculated as per ICMR guidelines where established. Refer to the product label for the complete nutritional declaration.",
  },
  ingredientsAndRegulatory: {
    smallHeading: "INGREDIENTS & QUALITY",
    heading: "Full Ingredient Disclosure and Product Information",
    paragraphs: [
      "At AROWHEY++, we believe product transparency is an important part of informed nutrition choices.",
      "The product packaging lists whey protein, maltodextrin, tricalcium phosphate, vitamins, minerals, permitted antioxidants and Class II preservatives in its ingredient declaration.",
    ],
    marqueePillars: [
      "Sugar-Free",
      "Sweetener-Free",
      "80% Concentrated Whey",
      "9 Essential Amino Acids",
      "9 Individual Sachets",
      "300g Pack",
      "Dietary Nutritional Supplement",
      "FSSAI 10821999000478",
    ],
    ingredientsTitle: "Ingredient Information",
    ingredients: [
      "Whey Protein",
      "Maltodextrin",
      "Tricalcium Phosphate",
      "Vitamins",
      "Minerals",
      "Permitted Antioxidants",
      "Class II Preservatives",
    ],
    additionalComponentsTitle: "Additional Components Listed in the Nutrition Panel:",
    additionalComponents: ["Pepsin", "Colostrum"],
    usageTitle: "Usage Information",
    usageItems: [
      "Recommended usage: 1–2 servings daily.",
      "Follow the directions provided on the product packaging.",
      "Use as directed by a healthcare professional.",
      "Dietary nutritional supplement, not for medicinal use.",
      "Not intended to diagnose, treat, cure or prevent any disease.",
    ],
    storageTitle: "Storage Instructions",
    storageItems: [
      "Store in a clean and dry place.",
      "Keep away from direct sunlight.",
      "Keep the sachets sealed until use.",
      "Keep out of reach of children.",
    ],
    regulatoryTitle: "Product and Regulatory Information",
    regulatoryDetails: [
      { label: "Brand", value: "AROWHEY++" },
      { label: "Product", value: "Concentrated Whey Protein with Amino Acid" },
      { label: "Net Weight", value: "300g (9 × 33.3g)" },
      { label: "Product Category", value: "Dietary Nutritional Supplement" },
      { label: "FSSAI Licence Number", value: "10821999000478", mono: true },
      {
        label: "Marketed By",
        value:
          "Arosa Biotech Private Limited\n23–24 Row House, Neelkanth Greens,\nPatlipada, Manpada, Thane (West),\nMaharashtra – 400610, India.",
      },
      {
        label: "Manufactured By",
        value:
          "Stepan Lifesciences Pvt. Ltd.\nPlot No. 184, Sector-6, IMT Manesar,\nGurugram, Haryana – 122052.",
      },
    ],
  },
  faqs: {
    smallHeading: "INGREDIENTS, USAGE AND QUESTIONS",
    heading: "Frequently Asked Questions About AROWHEY++",
    description:
      "Find answers to common questions about AROWHEY++ Whey Protein Powder, its formulation, flavours, nutritional values and usage.",
    items: [
      {
        number: "1",
        question: "What is AROWHEY++ Whey Protein Powder?",
        answer:
          "AROWHEY++ is a concentrated whey protein dietary supplement formulated with whey protein, 9 essential amino acids, selected vitamins and minerals. It is available in a convenient 300g pack containing 9 individual sachets.",
      },
      {
        number: "2",
        question: "How much protein does AROWHEY++ provide per serving?",
        answer:
          "Each 33.3g serving provides 13.33g of whey protein, as stated on the product's nutritional information panel.",
      },
      {
        number: "3",
        question: "What flavours are available in AROWHEY++?",
        answer:
          "AROWHEY++ is available in two flavours: Chocolate and Kesar Elaichi.",
      },
      {
        number: "4",
        question: "Is AROWHEY++ sugar-free and sweetener-free?",
        answer:
          "Yes. The packaging identifies AROWHEY++ as sugar-free and sweetener-free. Its nutritional panel also lists 0g sugar per 33.3g serving.",
      },
      {
        number: "5",
        question: "What is the pack size of AROWHEY++?",
        answer:
          "Each pack contains 300g of whey protein powder, divided into 9 individual sachets of approximately 33.3g each.",
      },
      {
        number: "6",
        question: "How do I prepare AROWHEY++?",
        answer:
          "Take a glass or mug containing lukewarm milk or water. Empty one sachet into it and stir until properly mixed. Follow the preparation directions on the product packaging.",
      },
      {
        number: "7",
        question: "How many servings can I consume daily?",
        answer:
          "The product packaging recommends 1–2 servings daily or as directed by a healthcare professional.",
      },
      {
        number: "8",
        question: "What vitamins and minerals are included in AROWHEY++?",
        answer:
          "The formulation includes Vitamin A, B1, B2, B3, B6, B12, Folic Acid, Vitamin C and Vitamin D, along with minerals such as calcium, chloride, magnesium, copper, iron, zinc, manganese, potassium and sodium.",
      },
      {
        number: "9",
        question: "Does AROWHEY++ contain essential amino acids?",
        answer:
          "Yes. The packaging identifies whey as a source of 9 essential amino acids.",
      },
      {
        number: "10",
        question: "Where can I buy AROWHEY++ online?",
        answer:
          "Explore the available AROWHEY++ flavours and product information through our website. Visit the Shop section to check current availability and purchase options.",
      },
    ] satisfies HomepageFaqItem[],
  },
  footer: {
    brand: "AROWHEY++",
    subHeading: "PROTEIN FOR EVERY BODY",
    intro:
      "Make everyday protein nutrition convenient with AROWHEY++. Explore concentrated whey protein with 9 essential amino acids, selected vitamins and minerals.",
    flavourLine: "Available in two flavours: Chocolate and Kesar Elaichi.",
    productLinks: [
      { label: "Shop AROWHEY++", href: "/shop" },
      {
        label: "Product Details",
        href: "/products/arowhey-sugar-free-whey-protein-powder",
      },
      {
        label: "Chocolate",
        href: "/products/arowhey-sugar-free-whey-protein-powder?flavour=chocolate",
      },
      {
        label: "Kesar Elaichi",
        href: "/products/arowhey-sugar-free-whey-protein-powder?flavour=kesar-elaichi",
      },
    ],
    exploreLinks: [
      { label: "Benefits and Features", href: "/#benefits" },
      { label: "Ingredients", href: "/#quality" },
      { label: "How to Prepare", href: "/#prepare" },
      { label: "Nutrition Facts", href: "/#nutrition-facts" },
      { label: "FAQs", href: "/#faq" },
    ],
    regulatoryItems: [
      { label: "Marketed By", value: "Arosa Biotech Private Limited" },
      { label: "Manufactured By", value: "Stepan Lifesciences Pvt. Ltd." },
      { label: "FSSAI Licence", value: "10821999000478", mono: true },
      { label: "Product Category", value: "Dietary Nutritional Supplement" },
    ],
    footerTagline: "AROWHEY– Protein for every body",
    copyright: "© 2026 Arosa Biotech Private Limited. All Rights Reserved.",
    disclaimer:
      "Dietary nutritional supplement, not for medicinal use. This product is not intended to diagnose, treat, cure or prevent any disease. Keep out of reach of children.",
  },
} as const;
