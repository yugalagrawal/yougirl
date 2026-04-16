import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
        isActive: true,
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        ingredients: { orderBy: { isKeyIngredient: "desc" } },
        skinConcerns: true,
        skinTypes: true,
      },
    });

    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    return Response.json(product);
  } catch (error) {
    console.error("[GET /api/products/[id]]", error);
    return Response.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}
