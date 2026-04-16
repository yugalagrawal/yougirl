import { SkinType, SkinConcern, BudgetRange, AgeRange } from "@prisma/client";

export interface QuizAnswers {
  skinType: SkinType;
  ageRange: AgeRange;
  skinConcerns: SkinConcern[];
  goals: string[];
  allergies: string[];
  routineExperience: string;
  texturePreferences: string[];
  budget: BudgetRange;
}

export interface ProductForScoring {
  id: string;
  name: string;
  slug: string;
  price: number;
  hydratingScore: number;
  antiAgingScore: number;
  brighteningScore: number;
  acneScore: number;
  darkSpotScore: number;
  sensitivityScore: number;
  hasFragrance: boolean;
  hasRetinol: boolean;
  hasNutOils: boolean;
  hasAcids: boolean;
  skinTypes: { skinType: SkinType }[];
  skinConcerns: { concern: SkinConcern }[];
}

export interface ScoredProduct {
  productId: string;
  score: number;
  reasons: string[];
  rank: number;
}

const BUDGET_CAPS: Record<BudgetRange, number> = {
  UNDER_500: 500,
  RANGE_500_1000: 1000,
  RANGE_1000_2000: 2000,
  ABOVE_2000: Infinity,
};

const CONCERN_REASONS: Record<SkinConcern, string> = {
  ACNE: "Helps control acne and breakouts",
  DARK_SPOTS: "Targets dark spots and discoloration",
  DULLNESS: "Restores natural radiance and glow",
  DRYNESS: "Deeply hydrates and combats dryness",
  FINE_LINES: "Smooths fine lines and signs of aging",
  LARGE_PORES: "Minimizes the appearance of pores",
  UNEVEN_TEXTURE: "Improves skin texture and smoothness",
  SENSITIVITY: "Gentle and soothing for sensitive skin",
  OILINESS: "Controls excess oil production",
  HYPERPIGMENTATION: "Fades hyperpigmentation and dark patches",
};

const GOAL_SCORE_MAP: Record<string, keyof ProductForScoring> = {
  hydration: "hydratingScore",
  brightening: "brighteningScore",
  "anti-aging": "antiAgingScore",
  "acne-control": "acneScore",
  "dark-spots": "darkSpotScore",
};

const GOAL_REASONS: Record<string, string> = {
  hydration: "Delivers deep, lasting hydration",
  brightening: "Brightens and evens skin tone",
  "anti-aging": "Fights signs of aging",
  "acne-control": "Actively controls acne",
  "dark-spots": "Reduces dark spots visibly",
  soothing: "Calms and soothes the skin",
};

export function scoreProducts(
  answers: QuizAnswers,
  products: ProductForScoring[]
): ScoredProduct[] {
  const budgetCap = BUDGET_CAPS[answers.budget];

  return products
    .filter((p) => p.price <= budgetCap)
    .map((product) => {
      let score = 0;
      const reasons: string[] = [];

      // Skin type match (+20)
      const skinTypeMatch = product.skinTypes.some(
        (st) => st.skinType === answers.skinType
      );
      if (skinTypeMatch) {
        score += 20;
        reasons.push(
          `Formulated for ${answers.skinType.toLowerCase().replace("_", " ")} skin`
        );
      }

      // Concern match (+15 each)
      const matchedConcerns = product.skinConcerns.filter((c) =>
        answers.skinConcerns.includes(c.concern)
      );
      matchedConcerns.forEach((c) => {
        score += 15;
        reasons.push(CONCERN_REASONS[c.concern]);
      });

      // Goal match (+10 each where score >= 7)
      answers.goals.forEach((goal) => {
        const field = GOAL_SCORE_MAP[goal];
        if (field && (product[field] as number) >= 7) {
          score += 10;
          reasons.push(GOAL_REASONS[goal] ?? goal);
        }
      });

      // Sensitivity bonus (+12)
      if (
        answers.skinType === "SENSITIVE" &&
        product.sensitivityScore >= 8
      ) {
        score += 12;
        reasons.push("Gentle enough for sensitive skin");
      }

      // Age-based anti-aging boost (+8)
      if (
        (answers.ageRange === "THIRTIES" ||
          answers.ageRange === "FORTIES_PLUS") &&
        product.antiAgingScore >= 6
      ) {
        score += 8;
        reasons.push("Supports mature skin needs");
      }

      // Allergy penalties (-50 each)
      if (answers.allergies.includes("fragrance") && product.hasFragrance)
        score -= 50;
      if (answers.allergies.includes("retinol") && product.hasRetinol)
        score -= 50;
      if (answers.allergies.includes("nuts") && product.hasNutOils)
        score -= 50;
      if (answers.allergies.includes("acids") && product.hasAcids)
        score -= 50;

      return {
        productId: product.id,
        score,
        reasons: [...new Set(reasons)],
        rank: 0,
      };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((p, i) => ({ ...p, rank: i + 1 }));
}

export const QUIZ_QUESTIONS = [
  {
    id: "skinType",
    step: 1,
    text: "What's your skin type?",
    subtitle: "Pick the one that describes your skin most of the time",
    type: "single" as const,
    options: [
      { value: "DRY", label: "Dry", description: "Feels tight, rough or flaky" },
      { value: "OILY", label: "Oily", description: "Shiny, enlarged pores" },
      { value: "COMBINATION", label: "Combination", description: "Oily T-zone, dry cheeks" },
      { value: "SENSITIVE", label: "Sensitive", description: "Reacts easily, redness or itching" },
      { value: "NORMAL", label: "Normal", description: "Balanced, rarely reacts" },
    ],
  },
  {
    id: "ageRange",
    step: 2,
    text: "What's your age range?",
    subtitle: "Helps us pick age-appropriate formulations",
    type: "single" as const,
    options: [
      { value: "TEEN", label: "13–19" },
      { value: "TWENTIES", label: "20–29" },
      { value: "THIRTIES", label: "30–39" },
      { value: "FORTIES_PLUS", label: "40+" },
    ],
  },
  {
    id: "skinConcerns",
    step: 3,
    text: "What are your biggest skin concerns?",
    subtitle: "Pick all that apply",
    type: "multi" as const,
    options: [
      { value: "ACNE", label: "Acne & Breakouts" },
      { value: "DARK_SPOTS", label: "Dark Spots" },
      { value: "DULLNESS", label: "Dullness & Lack of Glow" },
      { value: "DRYNESS", label: "Dryness & Dehydration" },
      { value: "FINE_LINES", label: "Fine Lines & Aging" },
      { value: "LARGE_PORES", label: "Large Pores" },
      { value: "UNEVEN_TEXTURE", label: "Uneven Texture" },
      { value: "OILINESS", label: "Excess Oiliness" },
    ],
  },
  {
    id: "goals",
    step: 4,
    text: "What are your skincare goals?",
    subtitle: "Select everything you'd like to achieve",
    type: "multi" as const,
    options: [
      { value: "hydration", label: "Deep Hydration" },
      { value: "brightening", label: "Brightening & Glow" },
      { value: "anti-aging", label: "Anti-Aging" },
      { value: "acne-control", label: "Acne Control" },
      { value: "soothing", label: "Soothing & Calming" },
      { value: "dark-spots", label: "Fade Dark Spots" },
    ],
  },
  {
    id: "allergies",
    step: 5,
    text: "Any ingredients you want to avoid?",
    subtitle: "We'll filter out products that contain these",
    type: "multi" as const,
    options: [
      { value: "fragrance", label: "Fragrance / Parfum" },
      { value: "nuts", label: "Nut-derived Oils" },
      { value: "retinol", label: "Retinol / Vitamin A" },
      { value: "acids", label: "Chemical Acids (AHA/BHA)" },
      { value: "none", label: "No restrictions" },
    ],
  },
  {
    id: "routineExperience",
    step: 6,
    text: "How's your current skincare routine?",
    subtitle: "We'll match products to your comfort level",
    type: "single" as const,
    options: [
      { value: "none", label: "I don't have one yet" },
      { value: "minimal", label: "Minimal — just cleanser + moisturiser" },
      { value: "moderate", label: "Moderate — 4 to 5 steps" },
      { value: "extensive", label: "Extensive — full AM/PM routine" },
    ],
  },
  {
    id: "texturePreferences",
    step: 7,
    text: "Which textures do you like?",
    subtitle: "Pick your favourites",
    type: "multi" as const,
    options: [
      { value: "gel", label: "Gel — lightweight & refreshing" },
      { value: "cream", label: "Cream — rich & nourishing" },
      { value: "serum", label: "Serum — targeted & fast-absorbing" },
      { value: "oil", label: "Face Oil — luxurious & potent" },
      { value: "balm", label: "Balm / Butter — thick & protective" },
    ],
  },
  {
    id: "budget",
    step: 8,
    text: "What's your budget per product?",
    subtitle: "We'll only show products within your range",
    type: "single" as const,
    options: [
      { value: "UNDER_500", label: "Under ₹500" },
      { value: "RANGE_500_1000", label: "₹500 – ₹1,000" },
      { value: "RANGE_1000_2000", label: "₹1,000 – ₹2,000" },
      { value: "ABOVE_2000", label: "₹2,000+" },
    ],
  },
];
