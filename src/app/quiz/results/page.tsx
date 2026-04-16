"use client";

import { useQuizStore } from "@/stores/quizStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { Button } from "@/components/ui/Button";
import { Sparkles, RotateCcw, Trophy } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";

export default function QuizResultsPage() {
  const router = useRouter();
  const { recommendations, isSubmitting, error, quizResponseId, reset } = useQuizStore();

  useEffect(() => {
    if (!quizResponseId && !isSubmitting) {
      router.replace("/quiz");
    }
  }, [quizResponseId, isSubmitting, router]);

  if (isSubmitting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Spinner className="w-10 h-10" />
        <p className="text-taupe">Analysing your skin profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-red-500 mb-6">{error}</p>
        <Button onClick={() => router.push("/quiz")}>Retake Quiz</Button>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-taupe mb-6">No products matched your skin profile. Try adjusting your answers.</p>
        <Button onClick={() => { reset(); router.push("/quiz"); }}>Retake Quiz</Button>
      </div>
    );
  }

  const topPick = recommendations[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="w-14 h-14 bg-blush rounded-full flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-7 h-7 text-plum" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl text-charcoal mb-3">
          Your Personalised Picks
        </h1>
        <p className="text-taupe text-lg">
          Based on your skin profile, here are the products we recommend — in order of match.
        </p>
      </div>

      {/* Top pick highlight */}
      <div className="bg-gradient-to-br from-blush to-sand rounded-3xl p-8 mb-10 flex flex-col sm:flex-row gap-8 items-center">
        <div className="relative w-40 h-40 rounded-2xl overflow-hidden flex-shrink-0 bg-white">
          {topPick.product.images?.[0]?.url ? (
            <Image
              src={topPick.product.images[0].url}
              alt={topPick.product.name}
              fill
              className="object-cover"
              sizes="160px"
            />
          ) : (
            <div className="w-full h-full bg-blush/40" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-5 h-5 text-plum" />
            <Badge variant="plum">Best Match</Badge>
          </div>
          <h2 className="font-display text-2xl text-charcoal mb-1">{topPick.product.name}</h2>
          <p className="text-taupe mb-3">{topPick.product.tagline}</p>
          <ul className="space-y-1 mb-4">
            {topPick.reasons.map((r, i) => (
              <li key={i} className="text-sm flex gap-1.5 items-start text-taupe">
                <span className="text-plum font-bold mt-0.5">✓</span> {r}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <span className="text-2xl font-bold text-plum">{formatPrice(topPick.product.price)}</span>
            <AddToCartButton
              product={{
                id: topPick.product.id,
                name: topPick.product.name,
                slug: topPick.product.slug,
                price: topPick.product.price,
                imageUrl: topPick.product.images?.[0]?.url ?? null,
              }}
            />
          </div>
        </div>
      </div>

      {/* Rest of recommendations */}
      {recommendations.length > 1 && (
        <>
          <h2 className="font-display text-2xl text-charcoal mb-6">More Great Matches</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {recommendations.slice(1).map((rec) => (
              <div key={rec.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="relative aspect-square bg-sand">
                  {rec.product.images?.[0]?.url ? (
                    <Image
                      src={rec.product.images[0].url}
                      alt={rec.product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full bg-blush/30" />
                  )}
                  <div className="absolute top-3 left-3">
                    <Badge variant="sage">Match #{rec.rank}</Badge>
                  </div>
                </div>
                <div className="p-4">
                  <Link href={`/products/${rec.product.slug}`}>
                    <h3 className="font-display font-semibold text-charcoal hover:text-plum transition-colors">
                      {rec.product.name}
                    </h3>
                  </Link>
                  <p className="text-taupe text-sm mt-1 line-clamp-1">{rec.product.tagline}</p>
                  <ul className="mt-2 space-y-1">
                    {rec.reasons.slice(0, 2).map((r, i) => (
                      <li key={i} className="text-xs text-taupe flex gap-1">
                        <span className="text-sage">✓</span> {r}
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-bold text-plum">{formatPrice(rec.product.price)}</span>
                    <AddToCartButton
                      product={{
                        id: rec.product.id,
                        name: rec.product.name,
                        slug: rec.product.slug,
                        price: rec.product.price,
                        imageUrl: rec.product.images?.[0]?.url ?? null,
                      }}
                      size="sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button variant="outline" onClick={() => { reset(); router.push("/quiz"); }}>
          <RotateCcw className="w-4 h-4" />
          Retake Quiz
        </Button>
        <Button asChild>
          <Link href="/products">Browse All Products</Link>
        </Button>
      </div>
    </div>
  );
}
