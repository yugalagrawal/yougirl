"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";

const SKIN_TYPES = [
  { value: "DRY", label: "Dry Skin" },
  { value: "OILY", label: "Oily Skin" },
  { value: "COMBINATION", label: "Combination" },
  { value: "SENSITIVE", label: "Sensitive" },
  { value: "NORMAL", label: "Normal" },
];

const SKIN_CONCERNS = [
  { value: "ACNE", label: "Acne" },
  { value: "DARK_SPOTS", label: "Dark Spots" },
  { value: "DULLNESS", label: "Dullness" },
  { value: "DRYNESS", label: "Dryness" },
  { value: "FINE_LINES", label: "Fine Lines" },
  { value: "LARGE_PORES", label: "Large Pores" },
  { value: "UNEVEN_TEXTURE", label: "Uneven Texture" },
  { value: "SENSITIVITY", label: "Sensitivity" },
  { value: "OILINESS", label: "Oiliness" },
  { value: "HYPERPIGMENTATION", label: "Hyperpigmentation" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
];

interface Category {
  id: string;
  name: string;
  slug: string;
}

export function ProductFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchValue, setSearchValue] = useState(searchParams.get("q") ?? "");

  const currentCategory = searchParams.get("category");
  const currentSkinType = searchParams.get("skinType") ?? "";
  const currentConcern = searchParams.get("concern") ?? "";
  const currentSort = searchParams.get("sort") ?? "newest";

  const hasActiveFilters = !!(
    searchValue ||
    currentCategory ||
    currentSkinType ||
    currentConcern ||
    currentSort !== "newest"
  );

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/products?${params.toString()}`);
    },
    [router, searchParams]
  );

  const handleSearch = (value: string) => {
    setSearchValue(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateParam("q", value || null);
    }, 350);
  };

  const clearAll = () => {
    setSearchValue("");
    router.push("/products");
  };

  return (
    <div className="mb-10 space-y-4">
      {/* ── Row 1: Search + Sort ────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-taupe pointer-events-none" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search products, ingredients, concerns…"
            className="w-full pl-11 pr-10 py-3 rounded-xl border border-sand bg-white text-charcoal placeholder:text-taupe/60 focus:outline-none focus:ring-2 focus:ring-plum/20 focus:border-plum transition-all text-sm"
          />
          {searchValue && (
            <button
              onClick={() => handleSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-taupe hover:text-charcoal transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort */}
        <select
          value={currentSort}
          onChange={(e) =>
            updateParam("sort", e.target.value === "newest" ? null : e.target.value)
          }
          className="px-4 py-3 rounded-xl border border-sand bg-white text-charcoal text-sm focus:outline-none focus:ring-2 focus:ring-plum/20 focus:border-plum transition-all cursor-pointer"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* ── Row 2: Category pills ───────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-semibold text-taupe uppercase tracking-wider mr-1 shrink-0">
          Category
        </span>
        <button
          onClick={() => updateParam("category", null)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            !currentCategory
              ? "bg-plum text-white shadow-sm"
              : "bg-sand text-taupe hover:bg-blush hover:text-plum"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() =>
              updateParam(
                "category",
                currentCategory === cat.slug ? null : cat.slug
              )
            }
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              currentCategory === cat.slug
                ? "bg-plum text-white shadow-sm"
                : "bg-sand text-taupe hover:bg-blush hover:text-plum"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* ── Row 3: Skin Type + Concern + Clear ─────────────────────── */}
      <div className="flex flex-wrap gap-3 items-center">
        <span className="text-xs font-semibold text-taupe uppercase tracking-wider flex items-center gap-1.5 shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
        </span>

        <select
          value={currentSkinType}
          onChange={(e) => updateParam("skinType", e.target.value || null)}
          className={`px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-plum/20 focus:border-plum transition-all cursor-pointer ${
            currentSkinType
              ? "border-plum bg-plum/5 text-plum font-medium"
              : "border-sand bg-white text-charcoal"
          }`}
        >
          <option value="">Skin Type</option>
          {SKIN_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        <select
          value={currentConcern}
          onChange={(e) => updateParam("concern", e.target.value || null)}
          className={`px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-plum/20 focus:border-plum transition-all cursor-pointer ${
            currentConcern
              ? "border-plum bg-plum/5 text-plum font-medium"
              : "border-sand bg-white text-charcoal"
          }`}
        >
          <option value="">Skin Concern</option>
          {SKIN_CONCERNS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-xs text-plum font-semibold hover:underline"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        )}

        {/* Active filter badges */}
        {currentSkinType && (
          <span className="inline-flex items-center gap-1 bg-plum/10 text-plum text-xs font-medium rounded-full px-2.5 py-1">
            {SKIN_TYPES.find((t) => t.value === currentSkinType)?.label}
            <button onClick={() => updateParam("skinType", null)}>
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
        {currentConcern && (
          <span className="inline-flex items-center gap-1 bg-plum/10 text-plum text-xs font-medium rounded-full px-2.5 py-1">
            {SKIN_CONCERNS.find((c) => c.value === currentConcern)?.label}
            <button onClick={() => updateParam("concern", null)}>
              <X className="w-3 h-3" />
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
