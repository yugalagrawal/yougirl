"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, useHydrated } from "@/stores/authStore";
import { useOrderStore } from "@/stores/orderStore";
import { formatPrice } from "@/lib/utils";

export default function OrdersPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hydrated = useHydrated();
  const orders = useOrderStore((s) => s.orders);

  useEffect(() => {
    if (hydrated && !user) router.replace("/login?next=/account/orders");
  }, [hydrated, user, router]);

  if (!user) return <div className="min-h-[60vh]" />;

  const fmt = (d: string) =>
    new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl text-plum">My Orders</h1>
        <p className="text-sm text-taupe mt-1">Hello, {user.name} 👋</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand p-12 text-center space-y-3">
          <div className="text-5xl">🛍️</div>
          <h2 className="text-xl font-semibold text-charcoal">No orders yet</h2>
          <p className="text-taupe text-sm">Your order history will appear here after your first purchase.</p>
          <Link href="/products" className="inline-block mt-3 px-6 py-2.5 bg-plum text-white rounded-xl font-semibold text-sm">
            Start shopping →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/checkout/confirmation?order=${o.id}`}
              className="block bg-white rounded-2xl border border-sand p-6 hover:border-plum/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-plum text-lg">{o.orderNumber}</p>
                  <p className="text-xs text-taupe">{fmt(o.createdAt)}</p>
                  <p className="text-sm text-charcoal mt-1">
                    {o.items.length} item{o.items.length !== 1 ? "s" : ""} ·{" "}
                    <span className="font-semibold">{formatPrice(o.total)}</span>
                  </p>
                </div>
                <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                  Confirmed
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
