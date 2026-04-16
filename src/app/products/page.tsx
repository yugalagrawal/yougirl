import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductSummary } from "@/types/product";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Products",
  description: "Browse all YouGirl organic skincare products — cleansers, serums, and moisturizers crafted for women.",
};

export const revalidate = 3600; // re-fetch from DB at most once per hour

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; concern?: string }>;
}) {
  const params = await searchParams;

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(params.category ? { category: { slug: params.category } } : {}),
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    include: {
      category: { select: { name: true, slug: true } },
      images: { where: { isPrimary: true }, take: 1 },
      skinConcerns: { select: { concern: true } },
      skinTypes: { select: { skinType: true } },
    },
  });

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-4xl text-charcoal mb-3">
          {params.category
            ? categories.find((c) => c.slug === params.category)?.name ?? "Products"
            : "All Products"}
        </h1>
        <p className="text-taupe text-lg">
          {products.length} products crafted for your skin
        </p>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link
          href="/products"
          className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
            !params.category
              ? "bg-plum text-white"
              : "bg-sand text-taupe hover:bg-blush hover:text-plum"
          }`}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}`}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
              params.category === cat.slug
                ? "bg-plum text-white"
                : "bg-sand text-taupe hover:bg-blush hover:text-plum"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Grid */}
      {products.length === 0 ? (
        <div className="text-center py-20 text-taupe">
          No products found. Try a different filter.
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
