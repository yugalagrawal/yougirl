import { algoliasearch } from "algoliasearch";

// Server-side client (admin key — never expose to browser)
export const algoliaClient = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID!,
  process.env.ALGOLIA_ADMIN_KEY!
);

export const PRODUCTS_INDEX = "products";
