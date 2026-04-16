import { prisma } from "@/lib/prisma";
import { QuizAnswersSchema } from "@/lib/validators/quiz";
import { scoreProducts, ProductForScoring } from "@/lib/quiz-engine";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const answers = QuizAnswersSchema.parse(body);

    // Fetch all active products for scoring
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        hydratingScore: true,
        antiAgingScore: true,
        brighteningScore: true,
        acneScore: true,
        darkSpotScore: true,
        sensitivityScore: true,
        hasFragrance: true,
        hasRetinol: true,
        hasNutOils: true,
        hasAcids: true,
        skinTypes: { select: { skinType: true } },
        skinConcerns: { select: { concern: true } },
      },
    });

    const scoringProducts: ProductForScoring[] = products.map((p) => ({
      ...p,
      price: Number(p.price),
    }));

    const scored = scoreProducts(answers, scoringProducts);

    // Persist quiz response
    const sessionId = answers.sessionId ?? uuidv4();

    const quizResponse = await prisma.quizResponse.create({
      data: {
        sessionId,
        skinType: answers.skinType,
        skinConcerns: answers.skinConcerns,
        goals: answers.goals,
        allergies: answers.allergies,
        budget: answers.budget,
        ageRange: answers.ageRange,
        recommendations: {
          create: scored.map((s) => ({
            productId: s.productId,
            score: s.score,
            reasons: s.reasons,
            rank: s.rank,
          })),
        },
      },
      include: {
        recommendations: {
          orderBy: { rank: "asc" },
          include: {
            product: {
              include: {
                images: { where: { isPrimary: true }, take: 1 },
                skinConcerns: true,
                skinTypes: true,
              },
            },
          },
        },
      },
    });

    return Response.json(
      { quizResponseId: quizResponse.id, recommendations: quizResponse.recommendations },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/quiz/submit]", error);
    return Response.json({ error: "Failed to process quiz" }, { status: 500 });
  }
}
