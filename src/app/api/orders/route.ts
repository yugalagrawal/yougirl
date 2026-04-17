import { prisma } from "@/lib/prisma";
import { getCart, deleteCart, calcCartTotals } from "@/lib/cart";
import { resend, FROM_EMAIL } from "@/lib/resend";
import { CheckoutSchema } from "@/lib/validators/checkout";
import { cookies } from "next/headers";

const COOKIE_NAME = process.env.CART_COOKIE_NAME ?? "yougirl_cart";

async function getNextOrderSequence(): Promise<number> {
  const count = await prisma.order.count();
  return count + 1;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = CheckoutSchema.parse(body);

    // Get cart
    const cookieStore = await cookies();
    const cartId = cookieStore.get(COOKIE_NAME)?.value;
    if (!cartId) {
      return Response.json({ error: "Cart not found" }, { status: 400 });
    }

    const cart = await getCart(cartId);
    if (!cart || cart.items.length === 0) {
      return Response.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Re-validate product prices from DB (never trust client)
    const productIds = cart.items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: { images: { where: { isPrimary: true }, take: 1 } },
    });

    // Check stock
    for (const item of cart.items) {
      const dbProduct = dbProducts.find((p) => p.id === item.productId);
      if (!dbProduct) {
        return Response.json(
          { error: `Product ${item.name} is no longer available` },
          { status: 409 }
        );
      }
      if (dbProduct.stock < item.quantity) {
        return Response.json(
          { error: `Insufficient stock for ${item.name}` },
          { status: 409 }
        );
      }
    }

    // Build order items with DB prices
    const orderItems = cart.items.map((item) => {
      const dbProduct = dbProducts.find((p) => p.id === item.productId)!;
      const unitPrice = Number(dbProduct.price);
      return {
        productId: item.productId,
        productName: dbProduct.name,
        productSlug: dbProduct.slug,
        imageUrl: dbProduct.images[0]?.url ?? null,
        quantity: item.quantity,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    });

    const { subtotal, shippingCharge, total } = calcCartTotals(
      orderItems.map((i) => ({
        ...i,
        name: i.productName,
        slug: i.productSlug,
        price: i.unitPrice,
      }))
    );

    // Generate order number
    const seq = await getNextOrderSequence();
    const year = new Date().getFullYear();
    const orderNumber = `YG-${year}-${String(seq).padStart(5, "0")}`;

    // Look up existing user by email to link order
    const existingUser = await prisma.user.findUnique({ where: { email: data.customerEmail } });

    // Create order in a transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          notes: data.notes,
          subtotal,
          shippingCharge,
          total,
          quizResponseId: data.quizResponseId,
          userId: existingUser?.id ?? null,
          items: {
            create: orderItems,
          },
        },
      });

      // Decrement stock
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return newOrder;
    });

    // Create initial status history entry
    await prisma.orderStatusHistory.create({
      data: { orderId: order.id, status: "PENDING", note: "Order placed" },
    });

    // Clear cart
    await deleteCart(cartId);

    // Send confirmation email
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: data.customerEmail,
        subject: `Order Confirmed — ${orderNumber} | YouGirl`,
        html: `
          <div style="font-family: 'DM Sans', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #FAF7F2;">
            <h1 style="color: #4A2942; font-size: 28px; margin-bottom: 8px;">Order Confirmed!</h1>
            <p style="color: #8C7B6E; font-size: 16px;">Hi ${data.customerName}, your YouGirl order is confirmed.</p>

            <div style="background: white; border-radius: 12px; padding: 24px; margin: 24px 0;">
              <p style="color: #1A1A1A; font-weight: 600; font-size: 18px; margin: 0 0 16px 0;">
                Order #${orderNumber}
              </p>
              ${orderItems
                .map(
                  (item) => `
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E8DDD0;">
                  <span style="color: #1A1A1A;">${item.productName} × ${item.quantity}</span>
                  <span style="color: #4A2942; font-weight: 600;">₹${item.lineTotal.toFixed(0)}</span>
                </div>
              `
                )
                .join("")}
              ${shippingCharge > 0 ? `<div style="display: flex; justify-content: space-between; padding: 8px 0;"><span style="color: #8C7B6E;">Shipping</span><span>₹${shippingCharge}</span></div>` : `<div style="padding: 8px 0; color: #8C7B6E;">Free shipping</div>`}
              <div style="display: flex; justify-content: space-between; padding: 12px 0; font-size: 18px; font-weight: 700;">
                <span>Total to pay</span>
                <span style="color: #4A2942;">₹${total.toFixed(0)}</span>
              </div>
            </div>

            <div style="background: #F2D4CC; border-radius: 12px; padding: 20px; margin: 16px 0;">
              <p style="color: #4A2942; font-weight: 600; margin: 0 0 8px 0;">Cash on Delivery</p>
              <p style="color: #8C7B6E; margin: 0;">Please keep ₹${total.toFixed(0)} ready at the time of delivery.</p>
            </div>

            <div style="margin-top: 16px;">
              <p style="color: #8C7B6E; font-size: 14px;">Delivering to: ${data.addressLine1}${data.addressLine2 ? ", " + data.addressLine2 : ""}, ${data.city}, ${data.state} — ${data.pincode}</p>
            </div>

            <p style="color: #8C7B6E; font-size: 13px; margin-top: 32px;">Made with love for your skin — YouGirl Team 💕</p>
          </div>
        `,
      });

      await prisma.order.update({
        where: { id: order.id },
        data: { emailSentAt: new Date() },
      });
    } catch (emailError) {
      console.error("[ORDER EMAIL FAILED] orderId:", order.id, "orderNumber:", orderNumber, "to:", data.customerEmail, "from:", FROM_EMAIL, "error:", JSON.stringify(emailError));
      // Don't fail the order if email fails
    }

    return Response.json(
      { orderId: order.id, orderNumber: order.orderNumber, total },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/orders]", error);
    if (error instanceof Error && error.name === "ZodError") {
      return Response.json({ error: "Invalid checkout data" }, { status: 400 });
    }
    return Response.json({ error: "Failed to create order" }, { status: 500 });
  }
}
