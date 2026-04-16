import * as fs from "fs";
import * as path from "path";

// Load .env manually (tsx doesn't auto-load it, Prisma CLI does)
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding YouGirl database...");

  // ─── Categories ─────────────────────────────────────────────────────────────
  const cleansers = await prisma.category.upsert({
    where: { slug: "cleansers" },
    update: {},
    create: {
      name: "Cleansers",
      slug: "cleansers",
      description: "Gentle yet effective formulas that cleanse without stripping your skin's natural barrier.",
      imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600",
      sortOrder: 1,
    },
  });

  const serums = await prisma.category.upsert({
    where: { slug: "serums" },
    update: {},
    create: {
      name: "Serums",
      slug: "serums",
      description: "Targeted, high-potency formulas that deliver active ingredients deep into your skin.",
      imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600",
      sortOrder: 2,
    },
  });

  const moisturizers = await prisma.category.upsert({
    where: { slug: "moisturizers" },
    update: {},
    create: {
      name: "Moisturizers",
      slug: "moisturizers",
      description: "Rich, nourishing formulas that lock in hydration and protect your skin all day.",
      imageUrl: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600",
      sortOrder: 3,
    },
  });

  console.log("✅ Categories created");

  // ─── Helper ──────────────────────────────────────────────────────────────────
  const PLACEHOLDER = "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800";

  async function createProduct(data: {
    name: string;
    slug: string;
    tagline: string;
    description: string;
    howToUse: string;
    price: number;
    compareAtPrice?: number;
    categoryId: string;
    isFeatured?: boolean;
    hydratingScore?: number;
    antiAgingScore?: number;
    brighteningScore?: number;
    acneScore?: number;
    darkSpotScore?: number;
    sensitivityScore?: number;
    hasFragrance?: boolean;
    hasRetinol?: boolean;
    hasNutOils?: boolean;
    hasAcids?: boolean;
    skinTypes: string[];
    skinConcerns: string[];
    ingredients: { name: string; benefit: string; isKeyIngredient?: boolean }[];
  }) {
    await prisma.product.upsert({
      where: { slug: data.slug },
      update: {},
      create: {
        name: data.name,
        slug: data.slug,
        tagline: data.tagline,
        description: data.description,
        howToUse: data.howToUse,
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        categoryId: data.categoryId,
        isFeatured: data.isFeatured ?? false,
        hydratingScore: data.hydratingScore ?? 0,
        antiAgingScore: data.antiAgingScore ?? 0,
        brighteningScore: data.brighteningScore ?? 0,
        acneScore: data.acneScore ?? 0,
        darkSpotScore: data.darkSpotScore ?? 0,
        sensitivityScore: data.sensitivityScore ?? 0,
        hasFragrance: data.hasFragrance ?? false,
        hasRetinol: data.hasRetinol ?? false,
        hasNutOils: data.hasNutOils ?? false,
        hasAcids: data.hasAcids ?? false,
        images: {
          create: {
            cloudinaryId: `yougirl/products/${data.slug}`,
            url: PLACEHOLDER,
            altText: data.name,
            isPrimary: true,
            sortOrder: 0,
          },
        },
        skinTypes: {
          create: data.skinTypes.map((st) => ({ skinType: st as never })),
        },
        skinConcerns: {
          create: data.skinConcerns.map((c) => ({ concern: c as never })),
        },
        ingredients: {
          create: data.ingredients,
        },
      },
    });
  }

  // ─── CLEANSERS (10 products) ─────────────────────────────────────────────────

  await createProduct({
    name: "Rose Clay Cleanser",
    slug: "rose-clay-cleanser",
    tagline: "Purify & soften with every wash",
    description: "A creamy clay cleanser infused with kaolin clay and rose hip extract that deeply purifies pores while keeping skin soft and balanced. The mild formula removes impurities, excess oil, and makeup residue without disrupting the skin's moisture barrier. Perfect for everyday use.",
    howToUse: "Apply a small amount to damp skin. Massage gently in circular motions for 30 seconds. Rinse with lukewarm water. Use morning and evening.",
    price: 449,
    compareAtPrice: 549,
    categoryId: cleansers.id,
    isFeatured: true,
    hydratingScore: 6,
    acneScore: 7,
    sensitivityScore: 8,
    hasFragrance: false,
    skinTypes: ["OILY", "COMBINATION", "NORMAL"],
    skinConcerns: ["ACNE", "LARGE_PORES", "OILINESS"],
    ingredients: [
      { name: "Kaolin Clay", benefit: "Absorbs excess oil and unclogs pores", isKeyIngredient: true },
      { name: "Rose Hip Extract", benefit: "Soothes and softens skin", isKeyIngredient: true },
      { name: "Glycerin", benefit: "Maintains moisture balance" },
      { name: "Allantoin", benefit: "Calms and repairs skin" },
    ],
  });

  await createProduct({
    name: "Green Tea Foam Wash",
    slug: "green-tea-foam-wash",
    tagline: "Antioxidant-rich daily cleanse",
    description: "A light, foaming facial cleanser packed with green tea polyphenols and niacinamide. This gentle foam effectively removes pollution, dirt, and sunscreen while delivering antioxidant protection. Leaves skin feeling fresh, clear, and bright — not tight.",
    howToUse: "Pump 1–2 times onto wet hands. Work into a lather and massage onto face. Rinse thoroughly. Suitable for twice-daily use.",
    price: 349,
    compareAtPrice: 399,
    categoryId: cleansers.id,
    hydratingScore: 5,
    brighteningScore: 7,
    acneScore: 6,
    sensitivityScore: 7,
    hasFragrance: false,
    skinTypes: ["OILY", "COMBINATION", "NORMAL"],
    skinConcerns: ["DULLNESS", "ACNE", "LARGE_PORES"],
    ingredients: [
      { name: "Green Tea Extract", benefit: "Fights free radicals and reduces inflammation", isKeyIngredient: true },
      { name: "Niacinamide 2%", benefit: "Minimises pores and brightens", isKeyIngredient: true },
      { name: "Zinc PCA", benefit: "Controls sebum production" },
    ],
  });

  await createProduct({
    name: "Micellar Cleansing Water",
    slug: "micellar-cleansing-water",
    tagline: "No-rinse gentle makeup remover",
    description: "Effortlessly dissolves makeup, SPF, and impurities with the power of micelles — tiny oil molecules suspended in soft water. No harsh rubbing required. Ideal as a first cleanse or a stand-alone cleanser on lazy days. Fragrance-free and safe for contact lens wearers.",
    howToUse: "Soak a cotton pad and hold against eyes/face for 10 seconds. Wipe gently. No rinsing required. Follow with your regular cleanser for a double cleanse.",
    price: 399,
    categoryId: cleansers.id,
    hydratingScore: 5,
    sensitivityScore: 10,
    hasFragrance: false,
    skinTypes: ["DRY", "SENSITIVE", "NORMAL", "COMBINATION"],
    skinConcerns: ["SENSITIVITY", "DRYNESS"],
    ingredients: [
      { name: "Micellar Water Complex", benefit: "Gently lifts makeup and impurities", isKeyIngredient: true },
      { name: "Panthenol (Vit B5)", benefit: "Soothes and hydrates skin", isKeyIngredient: true },
      { name: "Aloe Vera", benefit: "Calms irritation" },
    ],
  });

  await createProduct({
    name: "Oil Cleansing Balm",
    slug: "oil-cleansing-balm",
    tagline: "Melt away the day, beautifully",
    description: "A rich, buttery cleansing balm that transforms into a silky oil on contact with skin. It melts away stubborn SPF, long-wear makeup, and deep-seated impurities without stripping. Formulated with moringa and jojoba oils, it leaves skin nourished, never greasy.",
    howToUse: "Scoop a small amount with the spatula. Massage onto dry skin in circular motions for 60 seconds. Add water to emulsify to a milky texture. Rinse or tissue off. Use as a first cleanse.",
    price: 649,
    compareAtPrice: 799,
    categoryId: cleansers.id,
    isFeatured: true,
    hydratingScore: 8,
    antiAgingScore: 5,
    sensitivityScore: 7,
    hasNutOils: false,
    skinTypes: ["DRY", "NORMAL", "COMBINATION"],
    skinConcerns: ["DRYNESS", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Moringa Seed Oil", benefit: "Purifies and nourishes simultaneously", isKeyIngredient: true },
      { name: "Jojoba Oil", benefit: "Balances skin's natural oil production", isKeyIngredient: true },
      { name: "Shea Butter", benefit: "Deeply moisturises skin" },
      { name: "Vitamin E", benefit: "Protects against oxidative stress" },
    ],
  });

  await createProduct({
    name: "Turmeric Brightening Wash",
    slug: "turmeric-brightening-wash",
    tagline: "Ancient glow in every drop",
    description: "Harnessing the centuries-old power of turmeric, this brightening face wash delivers a natural golden glow. Enriched with wild turmeric root, vitamin C, and saffron extract, it gently exfoliates dull cells to reveal a visibly brighter, more even complexion with continued use.",
    howToUse: "Wet face. Apply a pea-sized amount. Massage for 1 minute. Rinse well. Use once daily, preferably in the morning. A slight yellow tint is normal.",
    price: 379,
    categoryId: cleansers.id,
    brighteningScore: 9,
    darkSpotScore: 7,
    hydratingScore: 4,
    sensitivityScore: 6,
    hasFragrance: false,
    skinTypes: ["NORMAL", "DRY", "COMBINATION"],
    skinConcerns: ["DULLNESS", "DARK_SPOTS", "HYPERPIGMENTATION"],
    ingredients: [
      { name: "Wild Turmeric Root", benefit: "Brightens and reduces hyperpigmentation", isKeyIngredient: true },
      { name: "Vitamin C (Ascorbic Acid)", benefit: "Evens skin tone and boosts radiance", isKeyIngredient: true },
      { name: "Saffron Extract", benefit: "Adds luminosity and glow" },
    ],
  });

  await createProduct({
    name: "Neem Purifying Cleanser",
    slug: "neem-purifying-cleanser",
    tagline: "Nature's answer to breakouts",
    description: "A targeted cleanser for acne-prone skin formulated with neem leaf extract, tea tree oil, and salicylic acid. This triple-action formula unclogs pores, controls oil, and fights acne-causing bacteria — without over-drying. Best for oily and breakout-prone skin.",
    howToUse: "Massage onto wet skin for 45 seconds. Rinse thoroughly. Start with once daily. If well-tolerated, use twice daily. Avoid contact with eyes.",
    price: 329,
    categoryId: cleansers.id,
    acneScore: 10,
    brighteningScore: 5,
    sensitivityScore: 4,
    hasAcids: true,
    hasFragrance: false,
    skinTypes: ["OILY", "COMBINATION"],
    skinConcerns: ["ACNE", "LARGE_PORES", "OILINESS"],
    ingredients: [
      { name: "Neem Leaf Extract", benefit: "Antibacterial, fights acne-causing bacteria", isKeyIngredient: true },
      { name: "Tea Tree Oil", benefit: "Natural antiseptic and anti-inflammatory", isKeyIngredient: true },
      { name: "Salicylic Acid 0.5%", benefit: "Exfoliates inside pores to prevent blackheads", isKeyIngredient: true },
    ],
  });

  await createProduct({
    name: "Gentle Milk Cleanser",
    slug: "gentle-milk-cleanser",
    tagline: "Whisper-soft cleanse for delicate skin",
    description: "A milky, non-foaming cleanser designed for dry and sensitive skin types. Infused with oat milk, chamomile, and ceramides, it cleanses without any stripping sensation. Leaves skin comfortable, supple, and calm. Dermatologist-tested, fragrance-free.",
    howToUse: "Apply to dry or slightly damp skin. Massage gently. Rinse with lukewarm water or remove with a warm damp cloth. Use morning and evening.",
    price: 479,
    compareAtPrice: 549,
    categoryId: cleansers.id,
    hydratingScore: 9,
    sensitivityScore: 10,
    hasFragrance: false,
    skinTypes: ["DRY", "SENSITIVE", "NORMAL"],
    skinConcerns: ["DRYNESS", "SENSITIVITY", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Oat Milk", benefit: "Soothes and strengthens sensitive skin", isKeyIngredient: true },
      { name: "Chamomile Extract", benefit: "Calms redness and irritation", isKeyIngredient: true },
      { name: "Ceramide NP", benefit: "Restores and reinforces skin barrier", isKeyIngredient: true },
      { name: "Glycerin", benefit: "Humectant that attracts moisture" },
    ],
  });

  await createProduct({
    name: "Charcoal Pore Cleanser",
    slug: "charcoal-pore-cleanser",
    tagline: "Deep clean, visible results",
    description: "Activated charcoal meets willow bark extract in this deep-pore cleansing gel. Like a magnet for impurities, the charcoal draws out blackheads, excess sebum, and pollution particles. Willow bark (nature's BHA) provides gentle chemical exfoliation to keep pores visibly cleaner.",
    howToUse: "Pump onto wet hands. Massage onto face avoiding eye area. Leave on for 30 seconds for a deeper clean. Rinse well. Use 2–3 times a week.",
    price: 419,
    categoryId: cleansers.id,
    acneScore: 8,
    brighteningScore: 6,
    sensitivityScore: 5,
    hasAcids: true,
    skinTypes: ["OILY", "COMBINATION"],
    skinConcerns: ["ACNE", "LARGE_PORES", "OILINESS", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Activated Charcoal", benefit: "Draws out deep-seated impurities and toxins", isKeyIngredient: true },
      { name: "Willow Bark Extract", benefit: "Natural salicylate that exfoliates and clarifies", isKeyIngredient: true },
      { name: "Zinc Oxide", benefit: "Mattifies and soothes" },
    ],
  });

  await createProduct({
    name: "Aloe Soothing Gel Wash",
    slug: "aloe-soothing-gel-wash",
    tagline: "Cool, calm, and collected skin",
    description: "A refreshing gel-formula cleanser that soothes as it cleanses. With 70% pure aloe vera, cucumber extract, and hyaluronic acid, this wash provides instant cooling relief to stressed, sunburned, or reactive skin. Redness visibly reduces with regular use.",
    howToUse: "Apply to wet skin. Gently massage and rinse. Suitable for morning and night. Refrigerate for an extra cooling effect in summer.",
    price: 349,
    categoryId: cleansers.id,
    hydratingScore: 8,
    sensitivityScore: 10,
    hasFragrance: false,
    skinTypes: ["SENSITIVE", "DRY", "NORMAL", "COMBINATION"],
    skinConcerns: ["SENSITIVITY", "DRYNESS"],
    ingredients: [
      { name: "Aloe Vera (70%)", benefit: "Intensely soothes, hydrates, and heals", isKeyIngredient: true },
      { name: "Cucumber Extract", benefit: "Cooling, anti-inflammatory properties", isKeyIngredient: true },
      { name: "Hyaluronic Acid", benefit: "Locks in moisture during cleansing" },
    ],
  });

  await createProduct({
    name: "Rice Water Brightening Cleanser",
    slug: "rice-water-brightening-cleanser",
    tagline: "K-beauty wisdom, Indian skin",
    description: "Inspired by centuries of Japanese beauty rituals, this milky cleanser harnesses fermented rice water to brighten and smooth. Rich in vitamins B1, B3, C, and minerals, rice water gently resurfaces skin over time. Paired with licorice root extract for a luminous, even tone.",
    howToUse: "Pump 2 times onto damp skin. Massage for 60 seconds to allow the rice water actives to work. Rinse with lukewarm water. Use morning and evening.",
    price: 429,
    compareAtPrice: 499,
    categoryId: cleansers.id,
    hydratingScore: 7,
    brighteningScore: 8,
    darkSpotScore: 6,
    sensitivityScore: 8,
    hasFragrance: false,
    skinTypes: ["NORMAL", "DRY", "COMBINATION", "SENSITIVE"],
    skinConcerns: ["DULLNESS", "DARK_SPOTS", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Fermented Rice Water", benefit: "Brightens, softens and evens skin tone", isKeyIngredient: true },
      { name: "Licorice Root Extract", benefit: "Fades dark spots and hyperpigmentation", isKeyIngredient: true },
      { name: "Inositol", benefit: "Improves skin elasticity and texture" },
    ],
  });

  console.log("✅ Cleansers seeded");

  // ─── SERUMS (10 products) ────────────────────────────────────────────────────

  await createProduct({
    name: "Rosehip Glow Serum",
    slug: "rosehip-glow-serum",
    tagline: "Your daily dose of radiance",
    description: "Cold-pressed rosehip seed oil meets vitamin C in this brightening serum powerhouse. Naturally rich in trans-retinoic acid (provitamin A), rosehip visibly reduces fine lines, scars, and dark spots over time. The added vitamin C complex accelerates brightening for a glow you'll notice in two weeks.",
    howToUse: "Apply 3–4 drops to clean skin morning and evening. Gently press into skin. Follow with moisturiser. Use SPF in the morning.",
    price: 849,
    compareAtPrice: 999,
    categoryId: serums.id,
    isFeatured: true,
    hydratingScore: 7,
    antiAgingScore: 8,
    brighteningScore: 9,
    darkSpotScore: 8,
    sensitivityScore: 7,
    hasFragrance: false,
    skinTypes: ["DRY", "NORMAL", "COMBINATION", "SENSITIVE"],
    skinConcerns: ["DARK_SPOTS", "DULLNESS", "FINE_LINES", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Rosehip Seed Oil", benefit: "Rich in vitamin A, C, E — brightens and repairs", isKeyIngredient: true },
      { name: "Vitamin C (15%)", benefit: "Powerful antioxidant, fades pigmentation", isKeyIngredient: true },
      { name: "Sea Buckthorn", benefit: "Boosts collagen and skin radiance" },
    ],
  });

  await createProduct({
    name: "Hyaluronic Hydra Serum",
    slug: "hyaluronic-hydra-serum",
    tagline: "Quench your skin's deepest thirst",
    description: "A multi-molecular weight hyaluronic acid serum that hydrates at every layer of the skin. The three sizes of HA molecules work in unison — large molecules form a moisture shield on the surface, mid-size ones plump the mid-layers, and small molecules penetrate deeply to hydrate from within. Plumped, dewy skin from day one.",
    howToUse: "Apply 4–5 drops to damp skin before moisturiser. Applying on damp skin enhances absorption. Layer morning and night for maximum plumping.",
    price: 799,
    categoryId: serums.id,
    isFeatured: true,
    hydratingScore: 10,
    antiAgingScore: 7,
    sensitivityScore: 9,
    hasFragrance: false,
    skinTypes: ["DRY", "SENSITIVE", "NORMAL", "COMBINATION", "OILY"],
    skinConcerns: ["DRYNESS", "FINE_LINES", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Hyaluronic Acid (3 weights)", benefit: "Hydrates all layers of skin simultaneously", isKeyIngredient: true },
      { name: "Sodium Hyaluronate", benefit: "Penetrates deeper than standard HA", isKeyIngredient: true },
      { name: "Panthenol", benefit: "Soothes and improves skin elasticity" },
    ],
  });

  await createProduct({
    name: "Niacinamide Pore Serum",
    slug: "niacinamide-pore-serum",
    tagline: "Fewer pores. Less oil. More you.",
    description: "10% niacinamide with zinc PCA — the gold-standard duo for minimising pores, controlling oil, and fading blemish marks. This lightweight water-based serum absorbs instantly with zero residue. After 4 weeks of consistent use, expect visibly tighter pores, balanced sebum, and a smoother canvas.",
    howToUse: "After cleansing, apply 2–3 drops to face and neck. Let absorb for 30 seconds before layering other products. Morning and night.",
    price: 699,
    compareAtPrice: 849,
    categoryId: serums.id,
    brighteningScore: 8,
    acneScore: 7,
    darkSpotScore: 8,
    sensitivityScore: 8,
    hasFragrance: false,
    skinTypes: ["OILY", "COMBINATION", "NORMAL"],
    skinConcerns: ["LARGE_PORES", "OILINESS", "ACNE", "DARK_SPOTS", "DULLNESS"],
    ingredients: [
      { name: "Niacinamide 10%", benefit: "Minimises pores, fades marks, controls oil", isKeyIngredient: true },
      { name: "Zinc PCA", benefit: "Regulates sebum production", isKeyIngredient: true },
      { name: "Tasmanian Pepper Fruit", benefit: "Soothes and reduces redness" },
    ],
  });

  await createProduct({
    name: "Retinol Renewal Serum",
    slug: "retinol-renewal-serum",
    tagline: "Turn back the clock, naturally",
    description: "A stabilised 0.3% retinol serum in a skin-soothing base of squalane and centella asiatica. Retinol is the most clinically proven anti-aging ingredient. This formulation buffers retinol for reduced irritation, making it suitable for retinol beginners. Expect smoother skin, softer fine lines, and improved texture in 8 weeks.",
    howToUse: "PM only. Apply 2–3 drops after cleansing. Start with 2 nights per week. Increase to nightly once your skin adjusts. Always wear SPF the next morning.",
    price: 1199,
    compareAtPrice: 1399,
    categoryId: serums.id,
    antiAgingScore: 10,
    brighteningScore: 7,
    darkSpotScore: 7,
    sensitivityScore: 4,
    hasRetinol: true,
    hasFragrance: false,
    skinTypes: ["NORMAL", "DRY", "COMBINATION"],
    skinConcerns: ["FINE_LINES", "UNEVEN_TEXTURE", "DARK_SPOTS", "DULLNESS"],
    ingredients: [
      { name: "Retinol 0.3%", benefit: "Stimulates collagen, reduces wrinkles", isKeyIngredient: true },
      { name: "Squalane", benefit: "Buffers retinol, prevents dryness", isKeyIngredient: true },
      { name: "Centella Asiatica", benefit: "Calms retinol-induced sensitivity" },
    ],
  });

  await createProduct({
    name: "Bakuchiol Youth Serum",
    slug: "bakuchiol-youth-serum",
    tagline: "Retinol results, zero irritation",
    description: "Bakuchiol, the plant-derived retinol alternative from babchi seeds, delivers retinol-like anti-aging results without the irritation. Safe during pregnancy, safe for sensitive skin, and safe to use in the morning. This serum combines 1% bakuchiol with sea kelp extract and peptides for comprehensive rejuvenation.",
    howToUse: "Apply 3–4 drops morning and evening. Suitable for all skin types including pregnant skin. Can be layered with most actives.",
    price: 999,
    categoryId: serums.id,
    isFeatured: true,
    antiAgingScore: 8,
    hydratingScore: 7,
    brighteningScore: 6,
    sensitivityScore: 9,
    hasFragrance: false,
    skinTypes: ["DRY", "SENSITIVE", "NORMAL", "COMBINATION"],
    skinConcerns: ["FINE_LINES", "DULLNESS", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Bakuchiol 1%", benefit: "Plant retinol alternative, no irritation", isKeyIngredient: true },
      { name: "Peptide Complex", benefit: "Stimulates collagen and firms skin", isKeyIngredient: true },
      { name: "Sea Kelp Extract", benefit: "Boosts hydration and skin elasticity" },
    ],
  });

  await createProduct({
    name: "Kojic Acid Dark Spot Serum",
    slug: "kojic-acid-dark-spot-serum",
    tagline: "Fade spots, reveal flawless skin",
    description: "A targeted treatment for stubborn dark spots, post-acne marks, and melasma. Kojic acid inhibits melanin production at the source while alpha arbutin and tranexamic acid work synergistically to fade existing pigmentation. Results visible in 3–4 weeks with consistent use.",
    howToUse: "After cleansing and toning, apply 2–3 drops only to areas of concern. Follow with moisturiser. PM use recommended. Always wear SPF during the day.",
    price: 879,
    compareAtPrice: 999,
    categoryId: serums.id,
    brighteningScore: 9,
    darkSpotScore: 10,
    sensitivityScore: 6,
    hasAcids: true,
    hasFragrance: false,
    skinTypes: ["NORMAL", "DRY", "COMBINATION", "OILY"],
    skinConcerns: ["DARK_SPOTS", "HYPERPIGMENTATION", "DULLNESS"],
    ingredients: [
      { name: "Kojic Acid 2%", benefit: "Inhibits melanin production for even tone", isKeyIngredient: true },
      { name: "Alpha Arbutin 2%", benefit: "Fades dark spots without irritation", isKeyIngredient: true },
      { name: "Tranexamic Acid 3%", benefit: "Targets melasma and deep pigmentation", isKeyIngredient: true },
    ],
  });

  await createProduct({
    name: "Peptide Firming Serum",
    slug: "peptide-firming-serum",
    tagline: "Lift, firm, glow — at any age",
    description: "A luxurious firming serum powered by five clinically proven peptides that signal your skin to produce more collagen and elastin. The result: visibly firmer, bouncier skin with reduced sagging and softened lines. Rich with ceramides and squalane for simultaneous intense hydration.",
    howToUse: "Warm 3–4 drops between fingertips. Press gently into skin using upward motions — neck, jaw, cheeks, forehead. Follow with moisturiser. Morning and evening.",
    price: 1349,
    compareAtPrice: 1599,
    categoryId: serums.id,
    antiAgingScore: 10,
    hydratingScore: 8,
    brighteningScore: 5,
    sensitivityScore: 9,
    hasFragrance: false,
    skinTypes: ["DRY", "NORMAL", "SENSITIVE"],
    skinConcerns: ["FINE_LINES", "DRYNESS", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Matrixyl 3000", benefit: "Clinically proven to reduce wrinkle depth by 45%", isKeyIngredient: true },
      { name: "Argireline (Acetyl Hexapeptide-3)", benefit: "Relaxes expression lines", isKeyIngredient: true },
      { name: "Ceramide Complex", benefit: "Restores and strengthens skin barrier" },
      { name: "Squalane", benefit: "Emollient that mimics skin's natural oils" },
    ],
  });

  await createProduct({
    name: "Tea Tree Blemish Serum",
    slug: "tea-tree-blemish-serum",
    tagline: "Spot treatment that actually works",
    description: "A fast-acting blemish serum combining 5% tea tree oil, salicylic acid, and willow bark for a triple-threat approach to acne. Use it as a targeted spot treatment on emerging pimples or as an all-over preventive treatment for chronic breakout-prone skin. Dries clear.",
    howToUse: "For spot treatment: apply 1 drop directly to blemish 2–3 times daily. For all-over use: apply a thin layer to acne-prone areas after cleansing. Do not apply to broken skin.",
    price: 599,
    categoryId: serums.id,
    acneScore: 10,
    brighteningScore: 4,
    sensitivityScore: 5,
    hasAcids: true,
    hasFragrance: false,
    skinTypes: ["OILY", "COMBINATION"],
    skinConcerns: ["ACNE", "LARGE_PORES", "OILINESS"],
    ingredients: [
      { name: "Tea Tree Oil 5%", benefit: "Kills acne-causing bacteria naturally", isKeyIngredient: true },
      { name: "Salicylic Acid 2%", benefit: "Penetrates pores to dissolve blockages", isKeyIngredient: true },
      { name: "Zinc Sulfate", benefit: "Reduces inflammation and controls oil" },
    ],
  });

  await createProduct({
    name: "Centella Cica Serum",
    slug: "centella-cica-serum",
    tagline: "Calm in a bottle",
    description: "Centella asiatica (cica) is Korean skincare's best-kept secret for healing and soothing. This 90% centella serum is formulated for compromised, reactive, and post-procedure skin. It accelerates wound healing, reduces redness, and reinforces the skin barrier. A must-have for anyone experiencing rosacea, eczema flares, or barrier damage.",
    howToUse: "Apply generously after cleansing. Can be layered under any moisturiser. Safe for multiple daily applications. Keep refrigerated for extra soothing effect.",
    price: 749,
    categoryId: serums.id,
    hydratingScore: 9,
    sensitivityScore: 10,
    hasFragrance: false,
    skinTypes: ["SENSITIVE", "DRY", "NORMAL"],
    skinConcerns: ["SENSITIVITY", "DRYNESS", "ACNE"],
    ingredients: [
      { name: "Centella Asiatica (90%)", benefit: "Heals, calms, and regenerates skin cells", isKeyIngredient: true },
      { name: "Madecassoside", benefit: "Anti-inflammatory, speeds healing", isKeyIngredient: true },
      { name: "Beta-Glucan", benefit: "Soothes and strengthens skin barrier" },
    ],
  });

  await createProduct({
    name: "Vitamin C Brightening Serum",
    slug: "vitamin-c-brightening-serum",
    tagline: "20% vitamin C for glass skin",
    description: "The most potent vitamin C serum in our lineup. 20% L-ascorbic acid in a ferulic acid and vitamin E base for maximum stability and efficacy. Fights UV-induced pigmentation, boosts collagen production, and delivers intense brightening. Best for skin that's already experienced with vitamin C.",
    howToUse: "Apply 3–4 drops to clean skin every morning. Let absorb for 2 minutes before SPF. Store in a cool, dark place. Use within 3 months of opening.",
    price: 1099,
    compareAtPrice: 1299,
    categoryId: serums.id,
    brighteningScore: 10,
    antiAgingScore: 8,
    darkSpotScore: 9,
    sensitivityScore: 5,
    hasAcids: true,
    hasFragrance: false,
    skinTypes: ["NORMAL", "OILY", "COMBINATION"],
    skinConcerns: ["DULLNESS", "DARK_SPOTS", "FINE_LINES", "HYPERPIGMENTATION"],
    ingredients: [
      { name: "L-Ascorbic Acid 20%", benefit: "Maximum-strength brightening and anti-aging", isKeyIngredient: true },
      { name: "Ferulic Acid", benefit: "Stabilises vitamin C and doubles its efficacy", isKeyIngredient: true },
      { name: "Vitamin E (Tocopherol)", benefit: "Antioxidant that enhances vitamin C absorption" },
    ],
  });

  console.log("✅ Serums seeded");

  // ─── MOISTURIZERS (10 products) ──────────────────────────────────────────────

  await createProduct({
    name: "Shea Butter Rich Cream",
    slug: "shea-butter-rich-cream",
    tagline: "Luxury nourishment for parched skin",
    description: "An intensely nourishing cream for severely dry and dehydrated skin. Unrefined shea butter, mango butter, and avocado oil form an occlusive layer that locks in moisture for 24 hours. Skin feels soft, plump, and supple from the very first application. Ideal as a night cream or winter essential.",
    howToUse: "Apply to clean face and neck. Use as a night cream or whenever skin feels extremely dry. A little goes a long way — warm between fingertips first.",
    price: 799,
    compareAtPrice: 949,
    categoryId: moisturizers.id,
    isFeatured: true,
    hydratingScore: 10,
    antiAgingScore: 7,
    sensitivityScore: 8,
    hasNutOils: false,
    hasFragrance: false,
    skinTypes: ["DRY", "SENSITIVE"],
    skinConcerns: ["DRYNESS", "FINE_LINES", "SENSITIVITY"],
    ingredients: [
      { name: "Unrefined Shea Butter", benefit: "Rich in fatty acids, intensely nourishes", isKeyIngredient: true },
      { name: "Mango Seed Butter", benefit: "Deeply moisturising, improves skin elasticity", isKeyIngredient: true },
      { name: "Avocado Oil", benefit: "Penetrating oil that boosts hydration" },
      { name: "Vitamin E", benefit: "Antioxidant protection against aging" },
    ],
  });

  await createProduct({
    name: "Ceramide Barrier Lotion",
    slug: "ceramide-barrier-lotion",
    tagline: "Rebuild. Restore. Protect.",
    description: "A lightweight but deeply moisturising lotion centred around ceramides — the lipids that form 50% of the skin's natural barrier. When the barrier is compromised (by over-exfoliation, harsh weather, or skin conditions), this ceramide lotion helps rebuild it. Contains three types of ceramides plus cholesterol and fatty acids for complete barrier restoration.",
    howToUse: "Apply liberally to face and neck after serums. Suitable for morning and evening. Apply within 60 seconds of cleansing while skin is still slightly damp for best absorption.",
    price: 949,
    categoryId: moisturizers.id,
    isFeatured: true,
    hydratingScore: 9,
    sensitivityScore: 10,
    hasFragrance: false,
    skinTypes: ["DRY", "SENSITIVE", "NORMAL"],
    skinConcerns: ["DRYNESS", "SENSITIVITY", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Ceramide NP, AP, EOP", benefit: "Rebuilds the skin barrier lipid matrix", isKeyIngredient: true },
      { name: "Cholesterol", benefit: "Essential for barrier function", isKeyIngredient: true },
      { name: "Hyaluronic Acid", benefit: "Draws water into skin layers" },
      { name: "Phytosphingosine", benefit: "Antimicrobial, reduces inflammation" },
    ],
  });

  await createProduct({
    name: "Jojoba Balancing Gel",
    slug: "jojoba-balancing-gel",
    tagline: "Hydration that works with your skin, not against it",
    description: "A water-based gel moisturiser that finally makes oily skin say yes to hydration. Jojoba oil is molecularly identical to skin's natural sebum, so it tricks the skin into producing less oil. Combined with niacinamide and willow herb, this gel hydrates, mattifies, and controls oil throughout the day.",
    howToUse: "Apply a thin layer to clean skin. Absorbs in seconds. Ideal as a morning moisturiser under SPF. Can also be used for touch-up hydration throughout the day.",
    price: 699,
    compareAtPrice: 799,
    categoryId: moisturizers.id,
    hydratingScore: 7,
    acneScore: 6,
    brighteningScore: 5,
    sensitivityScore: 7,
    hasFragrance: false,
    skinTypes: ["OILY", "COMBINATION", "NORMAL"],
    skinConcerns: ["OILINESS", "LARGE_PORES", "ACNE", "DULLNESS"],
    ingredients: [
      { name: "Jojoba Oil", benefit: "Mimics sebum to regulate natural oil production", isKeyIngredient: true },
      { name: "Niacinamide 5%", benefit: "Controls oil and tightens pores", isKeyIngredient: true },
      { name: "Willow Herb", benefit: "Anti-inflammatory, reduces redness" },
    ],
  });

  await createProduct({
    name: "SPF 30 Daytime Protect",
    slug: "spf30-daytime-protect",
    tagline: "The last step your skin truly needs",
    description: "An elegant, non-greasy daily moisturiser with broad-spectrum SPF 30 UVA/UVB protection. Unlike heavy sunscreens, this formula absorbs beautifully under makeup with a subtle luminous finish. Doubles as your morning moisturiser. No white cast, no pilling, no compromise.",
    howToUse: "Apply as the last step of your morning skincare routine. Use at least half a teaspoon for your face. Reapply every 2 hours if outdoors. Do not use as a PM moisturiser.",
    price: 849,
    compareAtPrice: 999,
    categoryId: moisturizers.id,
    isFeatured: true,
    hydratingScore: 7,
    brighteningScore: 5,
    sensitivityScore: 7,
    hasFragrance: false,
    skinTypes: ["NORMAL", "OILY", "COMBINATION", "DRY"],
    skinConcerns: ["DARK_SPOTS", "FINE_LINES", "DULLNESS"],
    ingredients: [
      { name: "Zinc Oxide + Titanium Dioxide", benefit: "Broad-spectrum UVA/UVB mineral protection", isKeyIngredient: true },
      { name: "Hyaluronic Acid", benefit: "Maintains hydration under sun protection", isKeyIngredient: true },
      { name: "Vitamin E", benefit: "Antioxidant boost against UV damage" },
    ],
  });

  await createProduct({
    name: "Overnight Renewal Butter",
    slug: "overnight-renewal-butter",
    tagline: "Wake up to transformed skin",
    description: "A rich overnight treatment that works with your skin's natural nocturnal repair cycle. Formulated with retinaldehyde (the gentler retinoid), bakuchiol, and a complex of plant stem cells, this butter accelerates cell turnover while you sleep. Morning skin is noticeably brighter, smoother, and firmer.",
    howToUse: "PM only. After all serums, apply a generous layer to face and neck. Leave on overnight. Wake up and rinse with water if desired, or leave on. Use 3–5 nights per week.",
    price: 1249,
    compareAtPrice: 1499,
    categoryId: moisturizers.id,
    antiAgingScore: 10,
    hydratingScore: 9,
    brighteningScore: 8,
    darkSpotScore: 7,
    sensitivityScore: 6,
    hasFragrance: false,
    skinTypes: ["DRY", "NORMAL", "COMBINATION"],
    skinConcerns: ["FINE_LINES", "DULLNESS", "DARK_SPOTS", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Retinaldehyde", benefit: "Gentle retinoid for overnight cell renewal", isKeyIngredient: true },
      { name: "Bakuchiol", benefit: "Boosts retinaldehyde without added irritation", isKeyIngredient: true },
      { name: "Plant Stem Cell Complex", benefit: "Activates skin's own repair mechanisms" },
    ],
  });

  await createProduct({
    name: "Aloe Vera Hydra Gel",
    slug: "aloe-vera-hydra-gel",
    tagline: "Pure, simple, endlessly versatile",
    description: "99% pure organic aloe vera gel — the most versatile skincare product you can own. Use it as a lightweight moisturiser, soothing after-sun treatment, calming mask, or makeup primer. Cold-processed and free from synthetic additives, it's the most natural way to hydrate and heal your skin.",
    howToUse: "Can be used multiple ways: (1) Daily moisturiser — apply a generous layer and let absorb. (2) Soothing mask — apply thick layer, leave 20 min, rinse. (3) Sunburn relief — apply cold from fridge. (4) Under makeup as a primer.",
    price: 299,
    compareAtPrice: 349,
    categoryId: moisturizers.id,
    hydratingScore: 8,
    sensitivityScore: 10,
    acneScore: 5,
    hasFragrance: false,
    skinTypes: ["SENSITIVE", "OILY", "COMBINATION", "DRY", "NORMAL"],
    skinConcerns: ["SENSITIVITY", "DRYNESS", "ACNE"],
    ingredients: [
      { name: "Organic Aloe Vera (99%)", benefit: "Hydrates, heals, and soothes any skin type", isKeyIngredient: true },
      { name: "Xanthan Gum", benefit: "Natural thickener, no synthetic gels" },
      { name: "Vitamin C", benefit: "Preserves and adds a brightening touch" },
    ],
  });

  await createProduct({
    name: "Oat Milk Calming Cream",
    slug: "oat-milk-calming-cream",
    tagline: "Science-backed comfort for irritated skin",
    description: "Colloidal oatmeal has been clinically proven to relieve itching, redness, and irritation in compromised and eczema-prone skin. This rich but non-greasy cream delivers colloidal oatmeal alongside allantoin and bisabolol for triple soothing action. Safe for babies, pregnancy, and the most reactive skin.",
    howToUse: "Apply to clean skin as often as needed. Can be used on face and body. Safe for daily use. For eczema flares, apply immediately after bathing to lock in moisture.",
    price: 749,
    categoryId: moisturizers.id,
    hydratingScore: 9,
    sensitivityScore: 10,
    hasFragrance: false,
    skinTypes: ["SENSITIVE", "DRY"],
    skinConcerns: ["SENSITIVITY", "DRYNESS"],
    ingredients: [
      { name: "Colloidal Oatmeal", benefit: "FDA-approved skin protectant, relieves eczema", isKeyIngredient: true },
      { name: "Allantoin", benefit: "Repairs and calms irritated skin", isKeyIngredient: true },
      { name: "Bisabolol", benefit: "Anti-inflammatory derived from chamomile" },
    ],
  });

  await createProduct({
    name: "Squalane Glow Drops",
    slug: "squalane-glow-drops",
    tagline: "A drop of luxury, a lifetime of glow",
    description: "Pure 100% plant-derived squalane — the skin's own lipid, now in a bottle. These silky glow drops can be used alone, mixed into your moisturiser, or layered over serums to add a natural luminosity and lock in all active ingredients underneath. Suitable for every skin type, including oily.",
    howToUse: "Use 2–3 drops as a final layer over your routine for a dewy finish. Or mix 1–2 drops into your moisturiser to boost its nourishing power. Can also be applied to dry areas only.",
    price: 899,
    compareAtPrice: 1099,
    categoryId: moisturizers.id,
    hydratingScore: 9,
    antiAgingScore: 6,
    sensitivityScore: 10,
    hasFragrance: false,
    skinTypes: ["DRY", "NORMAL", "SENSITIVE", "COMBINATION", "OILY"],
    skinConcerns: ["DRYNESS", "FINE_LINES", "DULLNESS"],
    ingredients: [
      { name: "Plant-Derived Squalane 100%", benefit: "Mimics skin lipids, zero pore-clogging", isKeyIngredient: true },
      { name: "Rosehip Oil", benefit: "Added glow and vitamin C boost" },
    ],
  });

  await createProduct({
    name: "Probiotic Balance Moisturizer",
    slug: "probiotic-balance-moisturizer",
    tagline: "Feed your skin's microbiome",
    description: "The future of skincare is microbiome-friendly. This moisturiser contains a live probiotic blend that strengthens the skin's resident bacteria, reducing inflammation, improving barrier function, and preventing acne at its source. Paired with prebiotic inulin to feed the good bacteria. Light texture, big results.",
    howToUse: "Apply morning and evening after serums. Can be used as a standalone moisturiser or under night cream. Store below 25°C. Do not freeze.",
    price: 1099,
    categoryId: moisturizers.id,
    hydratingScore: 8,
    acneScore: 7,
    sensitivityScore: 9,
    hasFragrance: false,
    skinTypes: ["NORMAL", "OILY", "COMBINATION", "SENSITIVE"],
    skinConcerns: ["ACNE", "SENSITIVITY", "DULLNESS", "LARGE_PORES"],
    ingredients: [
      { name: "Live Probiotic Blend (Lactobacillus)", benefit: "Balances skin microbiome, reduces inflammation", isKeyIngredient: true },
      { name: "Prebiotic Inulin", benefit: "Feeds good bacteria for long-term skin health", isKeyIngredient: true },
      { name: "Ceramide", benefit: "Supports barrier alongside microbiome benefits" },
    ],
  });

  await createProduct({
    name: "Rose Hip Nourishing Oil",
    slug: "rose-hip-nourishing-oil",
    tagline: "Chile's beauty secret, now yours",
    description: "100% pure cold-pressed rosehip seed oil from Chilean roses. One of the richest natural sources of omega-3 and omega-6 fatty acids, trans-retinoic acid (natural vitamin A), and vitamin C. Used by models worldwide for its ability to fade scars, stretch marks, and fine lines over time. A cult-classic, for good reason.",
    howToUse: "Apply 2–4 drops to clean skin at night. Press gently. Can be used alone or layered under a night cream. Start with every other night if your skin is new to facial oils.",
    price: 749,
    compareAtPrice: 899,
    categoryId: moisturizers.id,
    hydratingScore: 8,
    antiAgingScore: 8,
    brighteningScore: 7,
    darkSpotScore: 7,
    sensitivityScore: 6,
    hasFragrance: false,
    skinTypes: ["DRY", "NORMAL", "COMBINATION"],
    skinConcerns: ["FINE_LINES", "DARK_SPOTS", "DULLNESS", "UNEVEN_TEXTURE"],
    ingredients: [
      { name: "Cold-Pressed Rosehip Seed Oil", benefit: "Omega 3, 6, natural vitamin A and C", isKeyIngredient: true },
      { name: "Trans-Retinoic Acid (natural)", benefit: "Naturally occurring retinoid for cell renewal", isKeyIngredient: true },
    ],
  });

  console.log("✅ Moisturizers seeded");
  // ─── Update product images to unique placeholders ─────────────────────────
  const IMAGE_MAP: Record<string, string> = {
    "rose-clay-cleanser":            "https://picsum.photos/seed/rose-clay/600/600",
    "green-tea-foam-wash":           "https://picsum.photos/seed/greentea/600/600",
    "micellar-water":                "https://picsum.photos/seed/micellar/600/600",
    "oil-cleansing-balm":            "https://picsum.photos/seed/oilbalm/600/600",
    "turmeric-brightening-wash":     "https://picsum.photos/seed/turmeric/600/600",
    "neem-purifying-cleanser":       "https://picsum.photos/seed/neem/600/600",
    "gentle-milk-cleanser":          "https://picsum.photos/seed/milkclean/600/600",
    "charcoal-pore-cleanser":        "https://picsum.photos/seed/charcoal/600/600",
    "aloe-soothing-gel-wash":        "https://picsum.photos/seed/aloegel/600/600",
    "rice-water-brightening-cleanser":"https://picsum.photos/seed/ricewater/600/600",
    "rosehip-glow-serum":            "https://picsum.photos/seed/rosehip/600/600",
    "vitamin-c-brightening-serum":   "https://picsum.photos/seed/vitaminc/600/600",
    "hyaluronic-hydra-serum":        "https://picsum.photos/seed/hyaluronic/600/600",
    "niacinamide-pore-serum":        "https://picsum.photos/seed/niacinamide/600/600",
    "retinol-renewal-serum":         "https://picsum.photos/seed/retinol/600/600",
    "bakuchiol-youth-serum":         "https://picsum.photos/seed/bakuchiol/600/600",
    "kojic-acid-dark-spot-serum":    "https://picsum.photos/seed/kojicacid/600/600",
    "peptide-firming-serum":         "https://picsum.photos/seed/peptide/600/600",
    "tea-tree-blemish-serum":        "https://picsum.photos/seed/teatree/600/600",
    "centella-cica-serum":           "https://picsum.photos/seed/centella/600/600",
    "shea-butter-rich-cream":        "https://picsum.photos/seed/sheabutter/600/600",
    "ceramide-barrier-lotion":       "https://picsum.photos/seed/ceramide/600/600",
    "jojoba-balancing-gel":          "https://picsum.photos/seed/jojoba/600/600",
    "spf30-daytime-protect":         "https://picsum.photos/seed/spf30/600/600",
    "overnight-renewal-butter":      "https://picsum.photos/seed/overnight/600/600",
    "aloe-vera-hydra-gel":           "https://picsum.photos/seed/aloevera/600/600",
    "oat-milk-calming-cream":        "https://picsum.photos/seed/oatmilk/600/600",
    "squalane-glow-drops":           "https://picsum.photos/seed/squalane/600/600",
    "rose-hip-nourishing-oil":       "https://picsum.photos/seed/rosehipoil/600/600",
    "probiotic-balance-moisturizer": "https://picsum.photos/seed/probiotic/600/600",
  };

  for (const [slug, imageUrl] of Object.entries(IMAGE_MAP)) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: { images: true },
    });
    if (product && product.images.length > 0) {
      await prisma.productImage.update({
        where: { id: product.images[0].id },
        data: { url: imageUrl },
      });
    }
  }
  console.log("🖼️  Product images updated");

  console.log("🎉 All 30 YouGirl products seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
