"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Truck, MapPin } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useOrderStore } from "@/stores/orderStore";
import { useAuthStore, useHydrated } from "@/stores/authStore";

function Confirmation() {
  const orderId = useSearchParams().get("order");
  const order = useOrderStore((s) => s.orders.find((o) => o.id === orderId));
  const user = useAuthStore((s) => s.user);
  const hydrated = useHydrated();

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h2 className="font-display text-2xl text-charcoal mb-4">Order not found</h2>
        <Button asChild><Link href="/">Go Home</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-sage/30 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-10 h-10 text-sage" />
        </div>
        <h1 className="font-display text-3xl text-charcoal mb-2">Order Confirmed!</h1>
        <p className="text-taupe text-lg">
          Thank you, <strong>{order.customerName}</strong>. Your YouGirl products are on their way.
        </p>
        <div className="mt-4 inline-block bg-sand rounded-xl px-6 py-3">
          <p className="text-sm text-taupe">Order Number</p>
          <p className="text-xl font-bold text-plum">{order.orderNumber}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
        <h2 className="font-display text-lg text-charcoal mb-4">What you ordered</h2>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.slug} className="flex justify-between items-center py-2 border-b border-sand last:border-0">
              <div>
                <p className="font-medium text-charcoal text-sm">{item.productName}</p>
                <p className="text-xs text-taupe">Quantity: {item.quantity}</p>
              </div>
              <span className="font-semibold text-plum">{formatPrice(item.lineTotal)}</span>
            </div>
          ))}
        </div>
        <div className="pt-3 mt-3 space-y-1.5">
          <div className="flex justify-between text-sm text-taupe">
            <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-taupe">
            <span>Shipping</span>
            <span>{order.shippingCharge === 0 ? "FREE" : formatPrice(order.shippingCharge)}</span>
          </div>
          <div className="flex justify-between font-bold text-charcoal pt-2 border-t border-sand">
            <span>Total</span>
            <span className="text-plum text-lg">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-blush/40 rounded-2xl p-5 border border-blush">
          <Truck className="w-6 h-6 text-plum mb-3" />
          <h3 className="font-semibold text-charcoal mb-1">Pay on Delivery</h3>
          <p className="text-sm text-taupe">
            Keep <strong className="text-plum">{formatPrice(order.total)}</strong> ready when your order arrives.
          </p>
        </div>
        <div className="bg-sage/20 rounded-2xl p-5 border border-sage/40">
          <MapPin className="w-6 h-6 text-plum mb-3" />
          <h3 className="font-semibold text-charcoal mb-1">Delivering to</h3>
          <p className="text-sm text-taupe">
            {order.addressLine1}{order.addressLine2 ? `, ${order.addressLine2}` : ""}, {order.city}, {order.state} — {order.pincode}
          </p>
        </div>
      </div>

      {hydrated && !user && (
        <div className="bg-white border border-sand rounded-2xl p-5 mb-8 text-center">
          <p className="font-semibold text-charcoal mb-1">Track this order and check out faster next time</p>
          <p className="text-sm text-taupe mb-3">Create your account in 20 seconds with just a mobile number or Google.</p>
          <Link href="/login?next=/account/orders" className="inline-block bg-plum text-white px-6 py-2.5 rounded-full text-sm font-semibold">
            Save my details
          </Link>
        </div>
      )}

      <p className="text-center text-xs text-taupe mb-8">
        This is a sample store: no real order was placed and nothing was charged.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button asChild><Link href="/products">Continue Shopping</Link></Button>
        <Button variant="outline" asChild><Link href="/account/orders">My Orders</Link></Button>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={null}>
      <Confirmation />
    </Suspense>
  );
}
