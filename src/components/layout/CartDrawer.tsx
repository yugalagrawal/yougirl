"use client";

import { getProduct } from "@/lib/catalog";
import { ProductArt } from "@/components/product/ProductArt";

import { useCartStore } from "@/stores/cartStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { X, ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { useEffect } from "react";
import { useHydrated } from "@/stores/authStore";

export function CartDrawer() {
  const store = useCartStore();
  const hydrated = useHydrated();
  const { isOpen, closeCart, removeItem, updateQuantity } = store;
  // Render an empty bag until the saved cart has been read, so server and client HTML match.
  const items = hydrated ? store.items : [];
  const itemCount = () => items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = () => (hydrated ? store.subtotal() : 0);
  const shippingCharge = () => (hydrated ? store.shippingCharge() : 0);
  const total = () => (hydrated ? store.total() : 0);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-charcoal/40 z-40 backdrop-blur-sm"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-cream z-50 flex flex-col shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-sand">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-plum" />
            <h2 className="font-display text-lg text-charcoal">Your Bag ({itemCount()})</h2>
          </div>
          <button onClick={closeCart} className="p-2 rounded-lg hover:bg-sand transition-colors">
            <X className="w-5 h-5 text-taupe" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <ShoppingBag className="w-16 h-16 text-sand" />
              <p className="text-taupe font-medium">Your bag is empty</p>
              <p className="text-sm text-taupe/70">Add some YouGirl products to get started</p>
              <Button variant="outline" size="sm" onClick={closeCart} asChild>
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-4 bg-white rounded-xl p-4">
                {/* Image */}
                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-sand flex-shrink-0">
                  <ProductArt name={item.name} category={getProduct(item.slug)?.category.slug ?? "cleansers"} className="w-full h-full" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="font-medium text-charcoal text-sm line-clamp-2 hover:text-plum transition-colors"
                  >
                    {item.name}
                  </Link>
                  <p className="text-plum font-semibold text-sm mt-1">
                    {formatPrice(item.price)}
                  </p>

                  {/* Quantity + Remove */}
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1 bg-sand rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="p-1.5 hover:text-plum transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="p-1.5 hover:text-plum transition-colors"
                        disabled={item.quantity >= 10}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="text-taupe hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-sand space-y-3">
            {/* Totals */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm text-taupe">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal())}</span>
              </div>
              <div className="flex justify-between text-sm text-taupe">
                <span>Shipping</span>
                <span className={shippingCharge() === 0 ? "text-sage font-medium" : ""}>
                  {shippingCharge() === 0 ? "FREE" : formatPrice(shippingCharge())}
                </span>
              </div>
              <div className="pt-1">
                {shippingCharge() > 0 ? (
                  <p className="text-xs text-plum font-medium mb-1.5">
                    Add {formatPrice(499 - subtotal())} more for free shipping
                  </p>
                ) : (
                  <p className="text-xs text-green-700 font-medium mb-1.5">🎉 You&apos;ve unlocked free shipping</p>
                )}
                <div className="h-1.5 bg-sand rounded-full overflow-hidden">
                  <div
                    className="h-full bg-plum rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (subtotal() / 499) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="flex justify-between font-semibold text-charcoal pt-1 border-t border-sand">
                <span>Total</span>
                <span className="text-plum">{formatPrice(total())}</span>
              </div>
            </div>

            <Button className="w-full" onClick={closeCart} asChild>
              <Link href="/checkout">Checkout — Pay on Delivery</Link>
            </Button>

            <Button variant="ghost" size="sm" className="w-full" onClick={closeCart} asChild>
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
