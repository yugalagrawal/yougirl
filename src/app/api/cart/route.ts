import { getCart, setCart, CartItem } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

const COOKIE_NAME = process.env.CART_COOKIE_NAME ?? "yougirl_cart";

async function getCartId(): Promise<{ cartId: string; isNew: boolean }> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(COOKIE_NAME)?.value;
  if (existing) return { cartId: existing, isNew: false };
  return { cartId: uuidv4(), isNew: true };
}

export async function GET() {
  try {
    const { cartId } = await getCartId();
    const cart = await getCart(cartId);
    return Response.json(cart ?? { items: [] });
  } catch (error) {
    console.error("[GET /api/cart]", error);
    return Response.json({ items: [] });
  }
}

const AddToCartSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().min(1).max(10).default(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, quantity } = AddToCartSchema.parse(body);

    // Verify product exists and is active
    const product = await prisma.product.findFirst({
      where: { id: productId, isActive: true },
      include: {
        images: { where: { isPrimary: true }, take: 1 },
      },
    });

    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    const { cartId, isNew } = await getCartId();
    const existingCart = await getCart(cartId);
    const items: CartItem[] = existingCart?.items ?? [];

    const existingIndex = items.findIndex((i) => i.productId === productId);

    if (existingIndex >= 0) {
      items[existingIndex].quantity = Math.min(
        items[existingIndex].quantity + quantity,
        10
      );
    } else {
      items.push({
        productId,
        name: product.name,
        slug: product.slug,
        imageUrl: product.images[0]?.url ?? null,
        price: Number(product.price),
        quantity,
      });
    }

    const updatedCart = { items, updatedAt: new Date().toISOString() };
    await setCart(cartId, updatedCart);

    const response = Response.json({ cart: updatedCart, cartId });

    if (isNew) {
      response.headers.set(
        "Set-Cookie",
        `${COOKIE_NAME}=${cartId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`
      );
    }

    return response;
  } catch (error) {
    console.error("[POST /api/cart]", error);
    return Response.json({ error: "Failed to add to cart" }, { status: 500 });
  }
}
