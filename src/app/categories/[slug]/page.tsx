import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductSummary } from "@/types/product";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: "Category Not Found" };
  return { title: category.name, description: category.description ?? undefined };
}

export const revalidate = 3600;

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const products = await prisma.product.findMany({
    where: { categoryId: category.id, isActive: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    include: {
      category: { select: { name: true, slug: true } },
      images: { where: { isPrimary: true }, take: 1 },
      skinConcerns: { select: { concern: true } },
      skinTypes: { select: { skinType: true } },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-blush to-sand rounded-3xl p-10 mb-12 overflow-hidden">
        <div className="relative z-10">
          <p className="text-plum text-sm font-medium uppercase tracking-widest mb-2">Collection</p>
          <h1 className="font-display text-5xl text-charcoal mb-4">{category.name}</h1>
          {category.description && (
            <p className="text-taupe max-w-lg text-lg">{category.description}</p>
          )}
          <p className="mt-4 text-sm text-taupe">{products.length} products</p>
        </div>
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product as unknown as ProductSummary}
          />
        ))}
      </div>
    </div>
  );
}
