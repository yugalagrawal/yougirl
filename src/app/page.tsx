import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { ProductSummary } from "@/types/product";
import { Sparkles, ArrowRight } from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import { MarqueeStrip } from "@/components/home/MarqueeStrip";
import { HomeSearch } from "@/components/home/HomeSearch";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredProducts, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      take: 4,
      include: {
        category: { select: { name: true, slug: true } },
        images: { where: { isPrimary: true }, take: 1 },
        skinConcerns: { select: { concern: true } },
        skinTypes: { select: { skinType: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <div>
      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <HeroSection />

      {/* ─── MARQUEE STRIP ──────────────────────────────────────────────────── */}
      <MarqueeStrip />

      {/* ─── SEARCH ─────────────────────────────────────────────────────────── */}
      <HomeSearch />

      {/* ─── CATEGORIES ─────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1 bg-blush/50 text-plum text-xs font-semibold rounded-full px-3 py-1 mb-4 tracking-wide">
            ✦ Curated for you
          </span>
          <h2 className="font-display text-3xl sm:text-4xl text-charcoal mb-3">
            Shop the Collection
          </h2>
          <p className="text-taupe">Every step of your routine, perfected.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group relative aspect-[4/3] rounded-3xl overflow-hidden bg-sand hover:shadow-xl transition-shadow duration-300"
            >
              {cat.imageUrl && (
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="font-display text-2xl text-white mb-1">{cat.name}</h3>
                <span className="text-sm text-cream/80 flex items-center gap-1 group-hover:gap-2 transition-all">
                  Shop now <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── AI SKIN MATCH CTA ───────────────────────────────────────────────── */}
      <section className="mx-4 sm:mx-6 lg:mx-8 rounded-3xl overflow-hidden mb-20">
        <div className="bg-gradient-to-br from-plum to-plum-light px-8 py-16 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-0 left-0 w-64 h-64 bg-blush rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-sage rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <Sparkles className="w-10 h-10 text-blush mx-auto mb-4" />
            <h2 className="font-display text-3xl sm:text-4xl mb-2">
              Your skin is one&#8209;of&#8209;a&#8209;kind.
            </h2>
            <p className="font-display text-xl sm:text-2xl text-blush/90 mb-5 italic">
              Your routine should be too.
            </p>
            <p className="text-cream/80 text-lg mb-8 max-w-xl mx-auto">
              Stop guessing. Answer 8 quick questions and our AI analyzes your skin type,
              concerns, goals, and budget — then builds a personalized routine that actually
              works for you.
            </p>
            {/* Stat pills */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {["8 questions", "< 2 min", "AI-powered"].map((stat) => (
                <span
                  key={stat}
                  className="inline-block bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-medium text-cream border border-white/20"
                >
                  {stat}
                </span>
              ))}
            </div>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/quiz">Start AI Skin Match →</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ─── CUSTOMER FAVOURITES ────────────────────────────────────────────── */}
      {featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="inline-flex items-center gap-1 bg-blush/50 text-plum text-xs font-semibold rounded-full px-3 py-1 mb-2 tracking-wide">
                ✦ YouGirl Picks
              </span>
              <h2 className="font-display text-3xl sm:text-4xl text-charcoal mb-2">
                Customer Favourites
              </h2>
              <p className="text-taupe">Loved by 10,000+ women across India</p>
            </div>
            <Button variant="outline" asChild className="hidden sm:inline-flex">
              <Link href="/products">View All</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product as unknown as ProductSummary} />
            ))}
          </div>
          <div className="text-center mt-8 sm:hidden">
            <Button variant="outline" asChild>
              <Link href="/products">View All Products</Link>
            </Button>
          </div>
        </section>
      )}

      {/* ─── BRAND VALUES ────────────────────────────────────────────────────── */}
      <section className="bg-cream border-t border-sand py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl text-charcoal text-center mb-12">
            The YouGirl Promise
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                emoji: "🌿",
                title: "Organic & Clean",
                desc: "Every ingredient is plant-based, ethically sourced, and free from harmful chemicals.",
              },
              {
                emoji: "🔬",
                title: "Science-Backed",
                desc: "Formulated with dermatologists. Every product is clinically tested before it reaches you.",
              },
              {
                emoji: "💕",
                title: "Made for Women",
                desc: "Unlike generic skincare, our formulas are specifically designed for the unique needs of women's skin.",
              },
            ].map(({ emoji, title, desc }) => (
              <div key={title} className="text-center">
                <div className="text-4xl mb-4">{emoji}</div>
                <h3 className="font-display text-xl text-charcoal mb-3">{title}</h3>
                <p className="text-taupe text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
