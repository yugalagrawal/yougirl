"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

const QUICK_SEARCHES = [
  "Vitamin C",
  "Hyaluronic Acid",
  "Acne",
  "Dark Spots",
  "Dry Skin",
  "Anti-Aging",
];

export function HomeSearch() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleQuick = (term: string) => {
    router.push(`/products?q=${encodeURIComponent(term)}`);
  };

  return (
    <section className="bg-white border-y border-sand py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <p className="text-center text-sm font-semibold text-taupe uppercase tracking-widest mb-4">
          Find your perfect match
        </p>

        {/* Search form */}
        <form onSubmit={handleSubmit} className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-taupe pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ingredient, concern, or product name…"
            className="w-full pl-14 pr-32 py-4 rounded-2xl border-2 border-sand bg-cream text-charcoal placeholder:text-taupe/60 focus:outline-none focus:border-plum focus:bg-white transition-all text-sm shadow-sm"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-plum text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-plum/90 transition-colors"
          >
            Search
          </button>
        </form>

        {/* Quick search pills */}
        <div className="flex flex-wrap gap-2 justify-center mt-4">
          {QUICK_SEARCHES.map((term) => (
            <button
              key={term}
              onClick={() => handleQuick(term)}
              className="text-xs font-medium text-taupe bg-sand hover:bg-blush hover:text-plum px-3 py-1.5 rounded-full transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
