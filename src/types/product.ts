export interface ProductImage {
  url: string;
  altText?: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  price: number | string;
  compareAtPrice?: number | string | null;
  isFeatured: boolean;
  images: ProductImage[];
  category: { name: string; slug: string };
  skinConcerns: { concern: string }[];
  skinTypes: { skinType: string }[];
}

export interface ProductDetail extends ProductSummary {
  description: string;
  howToUse: string;
  stock: number;
  hydratingScore: number;
  antiAgingScore: number;
  brighteningScore: number;
  acneScore: number;
  darkSpotScore: number;
  sensitivityScore: number;
  hasFragrance: boolean;
  hasRetinol: boolean;
  ingredients: {
    id: string;
    name: string;
    benefit: string;
    isKeyIngredient: boolean;
  }[];
}
