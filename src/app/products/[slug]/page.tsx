import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { Leaf, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.tagline,
  };
}

export const revalidate = 3600;

const CONCERN_LABELS: Record<string, string> = {
  ACNE: "Acne & Breakouts", DARK_SPOTS: "Dark Spots", DULLNESS: "Dullness",
  DRYNESS: "Dryness", FINE_LINES: "Fine Lines", LARGE_PORES: "Large Pores",
  UNEVEN_TEXTURE: "Uneven Texture", SENSITIVITY: "Sensitive Skin",
  OILINESS: "Oily Skin", HYPERPIGMENTATION: "Hyperpigmentation",
};

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;

  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      ingredients: { orderBy: { isKeyIngredient: "desc" } },
      skinConcerns: true,
      skinTypes: true,
    },
  });

  if (!product) notFound();

  const primaryImage = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const priceNum = Number(product.price);
  const comparePriceNum = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount = comparePriceNum
    ? Math.round((1 - priceNum / comparePriceNum) * 100)
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">

        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-sand">
            {primaryImage ? (
              <Image
                src={primaryImage.url}
                alt={primaryImage.altText ?? product.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blush to-sand" />
            )}
            {discount && (
              <div className="absolute top-4 left-4 bg-plum text-white text-sm font-bold px-3 py-1 rounded-full">
                -{discount}%
              </div>
            )}
          </div>
          {/* Thumbnail strip */}
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img) => (
                <div key={img.id} className="relative w-20 h-20 rounded-xl overflow-hidden bg-sand flex-shrink-0">
                  <Image src={img.url} alt={img.altText ?? product.name} fill className="object-cover" sizes="80px" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {/* Breadcrumb */}
          <nav className="text-sm text-taupe mb-4">
            <Link href="/products" className="hover:text-plum">Products</Link>
            {" / "}
            <Link href={`/categories/${product.category.slug}`} className="hover:text-plum">{product.category.name}</Link>
          </nav>

          <h1 className="font-display text-3xl lg:text-4xl text-charcoal mb-2">{product.name}</h1>
          <p className="text-taupe text-lg mb-5">{product.tagline}</p>

          {/* Skin concerns */}
          <div className="flex flex-wrap gap-2 mb-6">
            {product.skinConcerns.map((c) => (
              <Badge key={c.concern} variant="blush">{CONCERN_LABELS[c.concern] ?? c.concern}</Badge>
            ))}
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-plum">{formatPrice(priceNum)}</span>
            {comparePriceNum && (
              <span className="text-xl text-taupe line-through">{formatPrice(comparePriceNum)}</span>
            )}
          </div>

          {/* Description */}
          <p className="text-taupe leading-relaxed mb-6">{product.description}</p>

          {/* Add to Cart */}
          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: priceNum,
              imageUrl: primaryImage?.url ?? null,
            }}
            size="lg"
            className="w-full sm:w-auto"
          />

          {/* Trust signals */}
          <div className="grid grid-cols-3 gap-4 mt-8 py-6 border-t border-sand">
            {[
              { icon: Truck, label: "Free shipping above ₹499" },
              { icon: ShieldCheck, label: "COD available" },
              { icon: Leaf, label: "100% organic" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 text-center">
                <Icon className="w-5 h-5 text-plum" />
                <span className="text-xs text-taupe">{label}</span>
              </div>
            ))}
          </div>

          {/* How to Use */}
          <div className="mt-8 p-5 bg-cream rounded-2xl border border-sand">
            <h3 className="font-display font-semibold text-charcoal mb-3">How to Use</h3>
            <p className="text-taupe text-sm leading-relaxed">{product.howToUse}</p>
          </div>

          {/* Ingredients */}
          {product.ingredients.length > 0 && (
            <div className="mt-6">
              <h3 className="font-display font-semibold text-charcoal mb-4">Key Ingredients</h3>
              <div className="space-y-3">
                {product.ingredients.filter((i) => i.isKeyIngredient).map((ing) => (
                  <div key={ing.id} className="flex gap-3 items-start">
                    <div className="w-2 h-2 rounded-full bg-plum mt-2 flex-shrink-0" />
                    <div>
                      <span className="font-medium text-charcoal text-sm">{ing.name}</span>
                      <span className="text-taupe text-sm"> — {ing.benefit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
