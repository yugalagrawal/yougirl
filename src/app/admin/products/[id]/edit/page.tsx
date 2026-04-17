import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductForm from "../../_components/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  const primaryImage = product.images[0];

  const initialData = {
    id: product.id,
    name: product.name,
    tagline: product.tagline,
    description: product.description,
    howToUse: product.howToUse,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    stock: product.stock,
    categoryId: product.categoryId,
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    hydratingScore: product.hydratingScore,
    antiAgingScore: product.antiAgingScore,
    brighteningScore: product.brighteningScore,
    acneScore: product.acneScore,
    darkSpotScore: product.darkSpotScore,
    sensitivityScore: product.sensitivityScore,
    hasFragrance: product.hasFragrance,
    hasRetinol: product.hasRetinol,
    hasNutOils: product.hasNutOils,
    hasAcids: product.hasAcids,
    primaryImagePublicId: primaryImage?.cloudinaryId ?? null,
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
        <p className="text-sm text-gray-500 mt-1">{product.name}</p>
      </div>
      <ProductForm categories={categories} initialData={initialData} />
    </div>
  );
}
