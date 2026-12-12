// Static catalog for the sample site. No database: everything is read from src/data/catalog.json.
import raw from "@/data/catalog.json";
import type { SkinType, SkinConcern } from "@/lib/enums";

export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
}

export interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  howToUse: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  hydratingScore: number;
  antiAgingScore: number;
  brighteningScore: number;
  acneScore: number;
  darkSpotScore: number;
  sensitivityScore: number;
  hasFragrance: boolean;
  hasRetinol: boolean;
  hasNutOils: boolean;
  hasAcids: boolean;
  images: { url: string; altText?: string | null; isPrimary: boolean; sortOrder: number }[];
  ingredients: { id: string; name: string; benefit: string; isKeyIngredient: boolean }[];
  skinConcerns: { concern: SkinConcern }[];
  skinTypes: { skinType: SkinType }[];
  category: { name: string; slug: string };
}

type RawProduct = Omit<CatalogProduct, "price" | "compareAtPrice" | "images"> & {
  price: number | string;
  compareAtPrice: number | string | null;
};
const data = raw as unknown as { categories: CatalogCategory[]; products: RawProduct[] };

// The seed used random stock photos; the sample site draws its own product art instead (see ProductArt).
export const products: CatalogProduct[] = data.products
  .filter((p) => p.isActive)
  .map((p) => ({
    ...p,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    images: [],
    category: { name: p.category.name, slug: p.category.slug },
  }));

export const categories: CatalogCategory[] = [...data.categories].sort((a, b) => a.sortOrder - b.sortOrder);

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getFeatured(n = 4) {
  return products.filter((p) => p.isFeatured).slice(0, n);
}

export function getProductsByCategory(slug: string) {
  return products
    .filter((p) => p.category.slug === slug)
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
}

export interface ProductQuery {
  category?: string;
  concern?: string;
  skinType?: string;
  sort?: string;
  q?: string;
}

export function queryProducts(params: ProductQuery) {
  let list = products.filter((p) => {
    if (params.category && p.category.slug !== params.category) return false;
    if (params.skinType && !p.skinTypes.some((s) => s.skinType === params.skinType)) return false;
    if (params.concern && !p.skinConcerns.some((c) => c.concern === params.concern)) return false;
    if (params.q) {
      const q = params.q.toLowerCase();
      if (![p.name, p.tagline, p.description].some((t) => t.toLowerCase().includes(q))) return false;
    }
    return true;
  });
  if (params.sort === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
  else if (params.sort === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
  else list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  return list;
}
