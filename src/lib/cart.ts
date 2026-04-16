import { redis, cartKey, CART_TTL } from "@/lib/redis";

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  price: number;
  quantity: number;
}

export interface CartData {
  items: CartItem[];
  updatedAt: string;
}

export async function getCart(cartId: string): Promise<CartData | null> {
  const data = await redis.get<CartData>(cartKey(cartId));
  return data;
}

export async function setCart(cartId: string, cart: CartData): Promise<void> {
  await redis.set(cartKey(cartId), cart, { ex: CART_TTL });
}

export async function deleteCart(cartId: string): Promise<void> {
  await redis.del(cartKey(cartId));
}

export function calcCartTotals(items: CartItem[]) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingCharge = subtotal >= 499 ? 0 : 49;
  const total = subtotal + shippingCharge;
  return { subtotal, shippingCharge, total };
}
