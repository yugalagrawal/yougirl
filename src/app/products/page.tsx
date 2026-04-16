import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductFilters } from "@/components/products/ProductFilters";
import { ProductSummary } from "@/types/product";
import { SkinType, SkinConcern } from "@prisma/client";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products",
  description:
    "Browse all YouGirl organic skincare products — cleansers, serums, and moisturizers crafted for women.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    concern?: string;
    skinType?: string;
    sort?: string;
    q?: string;
  }>;
}) {
  const params = await searchParams;

  // Build Prisma where clause from URL params
  const where: Record<string, unknown> = { isActive: true };

  if (params.category) {
    where.category = { slug: params.category };
  }
  if (params.skinType && Object.values(SkinType).includes(params.skinType as SkinType)) {
    where.skinTypes = { some: { skinType: params.skinType as SkinType } };
  }
  if (params.concern && Object.values(SkinConcern).includes(params.concern as SkinConcern)) {
    where.skinConcerns = { some: { concern: params.concern as SkinConcern } };
  }
  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
      { shortDescription: { contains: params.q, mode: "insensitive" } },
    ];
  }

  const orderBy =
    params.sort === "price_asc"
      ? { price: "asc" as const }
      : params.sort === "price_desc"
        ? { price: "desc" as const }
        : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }];

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: { select: { name: true, slug: true } },
        images: { where: { isPrimary: true }, take: 1 },
        skinConcerns: { select: { concern: true } },
        skinTypes: { select: { skinType: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const categoryName = categories.find((c) => c.slug === params.category)?.name;

  const pageTitle = params.q
    ? `Results for "${params.q}"`
    : categoryName ?? "All Products";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-4xl text-charcoal mb-2">{pageTitle}</h1>
        <p className="text-taupe">
          {products.length} {products.length === 1 ? "product" : "products"} found
        </p>
      </div>

      {/* Search + Filters */}
      <ProductFilters categories={categories} />

      {/* Grid */}
      {products.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-taupe text-lg mb-2">No products found.</p>
          <p className="text-taupe/70 text-sm">
            Try a different search term or remove some filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product as unknown as ProductSummary}
            />
          ))}
        </div>
      )}
    </div>
  );
}
