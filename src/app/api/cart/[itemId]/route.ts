import { getCart, setCart } from "@/lib/cart";
import { cookies } from "next/headers";
import { z } from "zod";
import { NextRequest } from "next/server";

const COOKIE_NAME = process.env.CART_COOKIE_NAME ?? "yougirl_cart";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const cookieStore = await cookies();
    const cartId = cookieStore.get(COOKIE_NAME)?.value;
    if (!cartId) return Response.json({ error: "No cart" }, { status: 404 });

    const { quantity } = z
      .object({ quantity: z.number().int().min(1).max(10) })
      .parse(await request.json());

    const cart = await getCart(cartId);
    if (!cart) return Response.json({ error: "Cart not found" }, { status: 404 });

    const idx = cart.items.findIndex((i) => i.productId === itemId);
    if (idx === -1) return Response.json({ error: "Item not found" }, { status: 404 });

    cart.items[idx].quantity = quantity;
    cart.updatedAt = new Date().toISOString();
    await setCart(cartId, cart);

    return Response.json({ cart });
  } catch (error) {
    console.error("[PATCH /api/cart/[itemId]]", error);
    return Response.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const cookieStore = await cookies();
    const cartId = cookieStore.get(COOKIE_NAME)?.value;
    if (!cartId) return Response.json({ error: "No cart" }, { status: 404 });

    const cart = await getCart(cartId);
    if (!cart) return Response.json({ error: "Cart not found" }, { status: 404 });

    cart.items = cart.items.filter((i) => i.productId !== itemId);
    cart.updatedAt = new Date().toISOString();
    await setCart(cartId, cart);

    return Response.json({ cart });
  } catch (error) {
    console.error("[DELETE /api/cart/[itemId]]", error);
    return Response.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
