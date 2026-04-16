import { prisma } from "@/lib/prisma";
import { redis, categoryKey } from "@/lib/redis";

export async function GET() {
  try {
    // Try Redis cache first (TTL 1 hour)
    const cached = await redis.get(categoryKey());
    if (cached) {
      return Response.json(cached);
    }

    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: true } },
      },
    });

    // Cache for 1 hour
    await redis.set(categoryKey(), categories, { ex: 3600 });

    return Response.json(categories);
  } catch (error) {
    console.error("[GET /api/categories]", error);
    // Fallback: fetch without cache
    try {
      const categories = await prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
      });
      return Response.json(categories);
    } catch {
      return Response.json({ error: "Failed to fetch categories" }, { status: 500 });
    }
  }
}
