import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { ProductSummary } from "@/types/product";

interface ProductCardProps {
  product: ProductSummary;
  quizScore?: number;
  quizReasons?: string[];
}

const CONCERN_LABELS: Record<string, string> = {
  ACNE: "Acne",
  DARK_SPOTS: "Dark Spots",
  DULLNESS: "Dullness",
  DRYNESS: "Dryness",
  FINE_LINES: "Anti-Aging",
  LARGE_PORES: "Pores",
  UNEVEN_TEXTURE: "Texture",
  SENSITIVITY: "Sensitive",
  OILINESS: "Oil Control",
  HYPERPIGMENTATION: "Pigmentation",
};

export function ProductCard({ product, quizScore, quizReasons }: ProductCardProps) {
  const primaryImage = product.images?.[0];
  const concerns = product.skinConcerns?.slice(0, 2) ?? [];

  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col">
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-square bg-sand overflow-hidden">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.altText ?? product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blush to-sand" />
        )}
        {product.isFeatured && (
          <div className="absolute top-3 left-3">
            <Badge variant="plum">Bestseller</Badge>
          </div>
        )}
        {quizScore && (
          <div className="absolute top-3 right-3">
            <Badge variant="sage">#{(quizScore / 10).toFixed(0)} Match</Badge>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category + Concerns */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {concerns.map((c) => (
            <Badge key={c.concern} variant="default">
              {CONCERN_LABELS[c.concern] ?? c.concern}
            </Badge>
          ))}
        </div>

        {/* Name */}
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-display font-semibold text-charcoal hover:text-plum transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </Link>
        <p className="text-taupe text-sm mt-1 line-clamp-1">{product.tagline}</p>

        {/* Quiz reasons */}
        {quizReasons && quizReasons.length > 0 && (
          <ul className="mt-2 space-y-1">
            {quizReasons.slice(0, 2).map((r, i) => (
              <li key={i} className="text-xs text-taupe flex gap-1 items-start">
                <span className="text-sage mt-0.5">✓</span>
                {r}
              </li>
            ))}
          </ul>
        )}

        {/* Price + CTA */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-plum text-lg">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-taupe text-sm line-through ml-2">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              imageUrl: primaryImage?.url ?? null,
            }}
            size="sm"
          />
        </div>
      </div>
    </div>
  );
}
