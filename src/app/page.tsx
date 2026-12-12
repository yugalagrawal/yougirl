import Link from "next/link";
import { ArrowRight, Droplets, FlaskConical, HeartHandshake, Leaf, Sparkles, Star, Truck } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductArt } from "@/components/product/ProductArt";
import { getFeatured, categories } from "@/lib/catalog";
import type { ProductSummary } from "@/types/product";

const TRUST = [
  { icon: Leaf, title: "100% organic", text: "Plant-based, ethically sourced" },
  { icon: FlaskConical, title: "Derm tested", text: "Formulated with dermatologists" },
  { icon: HeartHandshake, title: "Cruelty free", text: "Never tested on animals" },
  { icon: Truck, title: "Free shipping", text: "On orders above ₹499, COD too" },
];

const INGREDIENTS = [
  { name: "Rose water", note: "Calms and tones", color: "bg-blush" },
  { name: "Vitamin C", note: "Brightens dullness", color: "bg-[#F6E3C4]" },
  { name: "Hyaluronic acid", note: "Deep hydration", color: "bg-[#D9E7EE]" },
  { name: "Niacinamide", note: "Refines pores", color: "bg-sage/70" },
  { name: "Bakuchiol", note: "Gentle retinol alternative", color: "bg-[#E5D9EA]" },
];

const REVIEWS = [
  { name: "Ananya R.", city: "Mumbai", text: "The quiz picked a three-step routine under ₹1,500 and my skin has never been calmer.", product: "Ceramide Barrier Lotion" },
  { name: "Isha K.", city: "Bengaluru", text: "Finally a serum that doesn't sting. The Vitamin C one is now a permanent fixture.", product: "Vitamin C Brightening Serum" },
  { name: "Meera S.", city: "Jaipur", text: "COD made me try it without worry. Packaging is lovely and everything arrived in two days.", product: "Rose Clay Cleanser" },
];

export default function HomePage() {
  const featured = getFeatured(4);
  const heroProducts = [
    { name: "Rosehip Glow Serum", category: "serums" },
    { name: "Rose Clay Cleanser", category: "cleansers" },
    { name: "Shea Butter Rich Cream", category: "moisturizers" },
  ];

  return (
    <div>
      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center py-14 lg:py-20">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] uppercase text-plum/80 mb-6">
              <span className="w-8 h-px bg-plum/50" /> Organic · Made for women
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] text-charcoal leading-[1.05] mb-6">
              Skincare that
              <br />
              <span className="text-plum italic">listens</span> to your skin.
            </h1>
            <p className="text-lg text-taupe max-w-md mb-9 leading-relaxed">
              Clean, plant-powered formulas for women&apos;s skin. Pick your own, or let our two-minute
              quiz build the routine for you.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-plum text-white px-7 py-3.5 rounded-full font-semibold hover:bg-plum-light transition-colors"
              >
                Shop bestsellers <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 bg-white text-plum border border-plum/20 px-7 py-3.5 rounded-full font-semibold hover:border-plum transition-colors"
              >
                <Sparkles className="w-4 h-4" /> Find my routine
              </Link>
            </div>
            <div className="flex items-center gap-3 mt-9 text-sm text-taupe">
              <div className="flex text-[#D9A441]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span>Rated 4.8 by 10,000+ women</span>
            </div>
          </div>

          {/* Visual: arch + product trio */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none h-[420px] sm:h-[500px]">
              <div className="absolute inset-x-6 sm:inset-x-14 top-0 bottom-0 rounded-t-[999px] rounded-b-[2rem] bg-gradient-to-b from-blush to-sand" />
              <div className="absolute left-0 sm:left-4 bottom-8 w-[34%] aspect-[3/4] rounded-3xl overflow-hidden shadow-xl -rotate-3 border-4 border-cream">
                <ProductArt {...heroProducts[1]} className="w-full h-full" />
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[42%] aspect-[3/4.2] rounded-3xl overflow-hidden shadow-2xl border-4 border-cream z-10">
                <ProductArt {...heroProducts[0]} className="w-full h-full" />
              </div>
              <div className="absolute right-0 sm:right-4 bottom-14 w-[34%] aspect-[3/4] rounded-3xl overflow-hidden shadow-xl rotate-3 border-4 border-cream">
                <ProductArt {...heroProducts[2]} className="w-full h-full" />
              </div>
              <div className="absolute top-10 right-0 bg-white rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3 z-20">
                <span className="w-9 h-9 rounded-full bg-sage/60 flex items-center justify-center">
                  <Droplets className="w-4 h-4 text-plum" />
                </span>
                <span className="text-xs leading-tight">
                  <strong className="block text-charcoal text-sm">92% match</strong>
                  <span className="text-taupe">for dry, sensitive skin</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TRUST STRIP ───────────────────────────────────────────────────── */}
      <section className="border-y border-sand bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-cream flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-plum" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-charcoal">{title}</p>
                <p className="text-xs text-taupe">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── SHOP BY CATEGORY ──────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-plum/70 mb-2">Shop by step</p>
            <h2 className="font-display text-3xl sm:text-4xl text-charcoal">Build your routine</h2>
          </div>
          <Link href="/products" className="hidden sm:flex items-center gap-1 text-sm font-medium text-plum hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {categories.map((cat, i) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group relative aspect-[4/5] rounded-3xl overflow-hidden bg-sand"
            >
              <ProductArt name={cat.name === "Cleansers" ? "Rose Clay Cleanser" : cat.name === "Serums" ? "Rosehip Glow Serum" : "Shea Butter Rich Cream"} category={cat.slug} className="absolute inset-0 w-full h-full group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-transparent" />
              <div className="absolute top-5 left-5 text-xs text-white/80 tracking-widest">STEP 0{i + 1}</div>
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="font-display text-2xl text-white mb-1">{cat.name}</h3>
                <p className="text-sm text-white/75 line-clamp-2 mb-3">{cat.description}</p>
                <span className="inline-flex items-center gap-1 text-sm text-white font-medium group-hover:gap-2 transition-all">
                  Shop {cat.name.toLowerCase()} <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── BESTSELLERS ───────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-plum/70 mb-2">Customer favourites</p>
            <h2 className="font-display text-3xl sm:text-4xl text-charcoal">Bestsellers</h2>
          </div>
          <Link href="/products" className="hidden sm:flex items-center gap-1 text-sm font-medium text-plum hover:gap-2 transition-all">
            Shop all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p as unknown as ProductSummary} />
          ))}
        </div>
      </section>

      {/* ─── SKIN QUIZ ─────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="rounded-[2rem] bg-plum text-white overflow-hidden grid lg:grid-cols-2">
          <div className="p-8 sm:p-12 lg:p-16">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-blush mb-4">Skin quiz</p>
            <h2 className="font-display text-3xl sm:text-4xl leading-tight mb-4">
              Not sure where to start?
              <br />
              <span className="text-blush italic">We&apos;ll match you.</span>
            </h2>
            <p className="text-white/75 mb-8 max-w-md leading-relaxed">
              Answer eight quick questions about your skin, goals and budget. We rank the whole range for
              you and explain every pick in plain English.
            </p>
            <ol className="space-y-3 mb-9 text-sm">
              {["Tell us about your skin", "We score every product for you", "Get a routine you can shop in one tap"].map(
                (t, i) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-xs font-semibold">
                      {i + 1}
                    </span>
                    {t}
                  </li>
                )
              )}
            </ol>
            <Link
              href="/quiz"
              className="inline-flex items-center gap-2 bg-white text-plum px-7 py-3.5 rounded-full font-semibold hover:bg-blush transition-colors"
            >
              Start the 2-minute quiz <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="relative bg-plum-light/60 p-8 sm:p-12 flex items-center justify-center">
            <div className="w-full max-w-sm bg-cream text-charcoal rounded-3xl p-6 shadow-2xl">
              <div className="flex justify-between text-xs text-taupe mb-3">
                <span>Question 1 of 8</span>
                <span>12%</span>
              </div>
              <div className="h-1.5 bg-sand rounded-full mb-6">
                <div className="h-full w-[12%] bg-plum rounded-full" />
              </div>
              <p className="font-display text-xl mb-4">How does your skin feel by midday?</p>
              <div className="space-y-2.5">
                {["Tight and dry", "Shiny in the T-zone", "Comfortable", "Easily irritated"].map((o, i) => (
                  <Link
                    key={o}
                    href="/quiz"
                    className={`block px-4 py-3 rounded-xl border text-sm transition-colors ${
                      i === 1 ? "border-plum bg-blush/50 text-plum font-medium" : "border-sand bg-white hover:border-plum/40"
                    }`}
                  >
                    {o}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── INGREDIENTS ───────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-plum/70 mb-2">What goes in</p>
          <h2 className="font-display text-3xl sm:text-4xl text-charcoal">Honest ingredients, doing real work</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {INGREDIENTS.map((ing) => (
            <Link
              key={ing.name}
              href={`/products?q=${encodeURIComponent(ing.name.split(" ")[0])}`}
              className={`${ing.color} rounded-3xl p-6 hover:-translate-y-1 transition-transform`}
            >
              <p className="font-display text-lg text-charcoal mb-1">{ing.name}</p>
              <p className="text-xs text-charcoal/65">{ing.note}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── REVIEWS ───────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-plum/70 mb-2">Loved by women across India</p>
          <h2 className="font-display text-3xl sm:text-4xl text-charcoal">Real routines, real results</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="bg-white rounded-3xl p-7 border border-sand">
              <div className="flex text-[#D9A441] mb-4">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <blockquote className="text-charcoal leading-relaxed mb-5">&ldquo;{r.text}&rdquo;</blockquote>
              <figcaption className="text-sm">
                <strong className="text-charcoal">{r.name}</strong>
                <span className="text-taupe"> · {r.city}</span>
                <span className="block text-xs text-plum mt-1">Bought: {r.product}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
