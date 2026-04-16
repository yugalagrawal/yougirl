import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

// Simple DB-based search — replace with Algolia once configured
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q") ?? "";
    const category = searchParams.get("category");

    if (!q.trim()) {
      return Response.json({ hits: [] });
    }

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(category ? { category: { slug: category } } : {}),
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { tagline: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          {
            ingredients: {
              some: { name: { contains: q, mode: "insensitive" } },
            },
          },
          {
            skinConcerns: {
              some: {
                concern: {
                  in: q
                    .toLowerCase()
                    .includes("acne")
                    ? ["ACNE"]
                    : q.toLowerCase().includes("dry")
                      ? ["DRYNESS"]
                      : q.toLowerCase().includes("bright")
                        ? ["DULLNESS"]
                        : [],
                },
              },
            },
          },
        ],
      },
      take: 8,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: { select: { name: true, slug: true } },
      },
    });

    return Response.json({ hits: products });
  } catch (error) {
    console.error("[GET /api/search]", error);
    return Response.json({ hits: [] });
  }
}
