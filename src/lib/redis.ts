import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export const CART_TTL = parseInt(process.env.CART_TTL_SECONDS ?? "604800");
export const cartKey = (id: string) => `cart:${id}`;
export const categoryKey = () => `categories:all`;
