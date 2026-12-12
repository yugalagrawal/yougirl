import { queryProducts, categories } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductFilters } from "@/components/products/ProductFilters";
import { ProductSummary } from "@/types/product";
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
  const products = queryProducts(params);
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
