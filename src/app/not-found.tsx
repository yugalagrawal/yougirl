import Link from "next/link";
import { ProductArt } from "@/components/product/ProductArt";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="w-40 h-40 rounded-3xl overflow-hidden mx-auto mb-8 shadow-lg">
        <ProductArt name="Aloe Soothing Gel Wash" category="cleansers" className="w-full h-full" />
      </div>
      <p className="text-xs font-semibold tracking-[0.22em] uppercase text-plum/70 mb-2">Error 404</p>
      <h1 className="font-display text-4xl text-charcoal mb-3">This page wandered off</h1>
      <p className="text-taupe mb-8">The page you&apos;re looking for doesn&apos;t exist, but your glow is only a click away.</p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/" className="bg-plum text-white px-7 py-3 rounded-full font-semibold hover:bg-plum-light transition-colors">Back to home</Link>
        <Link href="/products" className="bg-white text-plum border border-plum/20 px-7 py-3 rounded-full font-semibold hover:border-plum transition-colors">Shop all</Link>
      </div>
    </div>
  );
}
