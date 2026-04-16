import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { SkinType, SkinConcern } from "@prisma/client";
import { NextRequest } from "next/server";

const QuerySchema = z.object({
  category: z.string().optional(),
  skinType: z.nativeEnum(SkinType).optional(),
  concern: z.nativeEnum(SkinConcern).optional(),
  featured: z.coerce.boolean().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(12),
  sort: z.enum(["price_asc", "price_desc", "newest"]).default("newest"),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const params = QuerySchema.parse(Object.fromEntries(searchParams));

    const where: Record<string, unknown> = { isActive: true };

    if (params.category) {
      where.category = { slug: params.category };
    }
    if (params.skinType) {
      where.skinTypes = { some: { skinType: params.skinType } };
    }
    if (params.concern) {
      where.skinConcerns = { some: { concern: params.concern } };
    }
    if (params.featured) {
      where.isFeatured = true;
    }

    const orderBy =
      params.sort === "price_asc"
        ? { price: "asc" as const }
        : params.sort === "price_desc"
          ? { price: "desc" as const }
          : { createdAt: "desc" as const };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        include: {
          category: { select: { name: true, slug: true } },
          images: {
            where: { isPrimary: true },
            select: { url: true, altText: true },
            take: 1,
          },
          skinConcerns: { select: { concern: true } },
          skinTypes: { select: { skinType: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return Response.json({
      products,
      pagination: {
        total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(total / params.limit),
      },
    });
  } catch (error) {
    console.error("[GET /api/products]", error);
    return Response.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
