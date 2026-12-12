"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronDown, Lock, Package, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore, useHydrated } from "@/stores/authStore";
import { useOrderStore } from "@/stores/orderStore";
import { getProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/utils";
import { ProductArt } from "@/components/product/ProductArt";
import { CheckoutSchema, CheckoutInput, INDIA_STATES, stateFromPincode } from "@/lib/validators/checkout";

const field =
  "w-full px-4 py-3 rounded-xl border bg-white text-charcoal placeholder:text-taupe/50 focus:outline-none focus:ring-2 focus:ring-plum/20 focus:border-plum transition-all";

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-charcoal mb-1.5">{label}</span>
      {children}
      {error ? <span className="block text-xs text-red-600 mt-1">{error}</span> : hint}
    </label>
  );
}

function deliveryWindow() {
  const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const a = new Date();
  a.setDate(a.getDate() + 3);
  const b = new Date();
  b.setDate(b.getDate() + 5);
  return `${fmt(a)} – ${fmt(b)}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const addOrder = useOrderStore((s) => s.addOrder);
  const { items, subtotal, shippingCharge, total, clearCart } = useCartStore();

  const [placing, setPlacing] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(CheckoutSchema),
    mode: "onTouched",
    defaultValues: { customerEmail: "" },
  });

  const pincode = watch("pincode") ?? "";
  const detectedState = stateFromPincode(pincode);
  const pinOk = /^\d{6}$/.test(pincode);

  // Prefill from a signed-in account
  useEffect(() => {
    if (!user) return;
    setValue("customerName", user.name);
    if (user.method === "phone") setValue("customerPhone", user.identifier);
    else {
      setValue("customerEmail", user.identifier);
      setShowEmail(true);
    }
  }, [user, setValue]);

  // Pre-fill state as soon as the pincode is complete
  useEffect(() => {
    if (detectedState) setValue("state", detectedState, { shouldValidate: true });
  }, [detectedState, setValue]);

  if (!hydrated) return <div className="min-h-[60vh]" />;

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <Package className="w-16 h-16 text-sand mx-auto mb-4" />
        <h2 className="font-display text-2xl text-charcoal mb-2">Your bag is empty</h2>
        <p className="text-taupe mb-6">Add a product or two to check out.</p>
        <Link href="/products" className="inline-block bg-plum text-white px-7 py-3 rounded-full font-semibold">
          Browse products
        </Link>
      </div>
    );
  }

  const onSubmit = async (data: CheckoutInput) => {
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 700));
    // Sample store: the order is kept in this browser only.
    const order = addOrder({
      customerName: data.customerName,
      customerEmail: data.customerEmail ?? "",
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      items: items.map((i) => ({
        productName: i.name,
        slug: i.slug,
        quantity: i.quantity,
        unitPrice: i.price,
        lineTotal: i.price * i.quantity,
      })),
      subtotal: subtotal(),
      shippingCharge: shippingCharge(),
      total: total(),
    });
    clearCart();
    router.push(`/checkout/confirmation?order=${order.id}`);
  };

  const Summary = (
    <div className="space-y-4">
      <div className="space-y-3">
        {items.map((i) => (
          <div key={i.productId} className="flex items-center gap-3">
            <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-sand">
              <ProductArt name={i.name} category={getProduct(i.slug)?.category.slug ?? "cleansers"} className="w-full h-full" />
              <span className="absolute -top-0 -right-0 bg-taupe text-white text-[10px] w-5 h-5 rounded-bl-lg flex items-center justify-center">
                {i.quantity}
              </span>
            </div>
            <p className="flex-1 text-sm text-charcoal leading-snug">{i.name}</p>
            <span className="text-sm font-medium">{formatPrice(i.price * i.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-sand pt-3 space-y-1.5 text-sm">
        <div className="flex justify-between text-taupe">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal())}</span>
        </div>
        <div className="flex justify-between text-taupe">
          <span>Shipping</span>
          <span className={shippingCharge() === 0 ? "text-green-700 font-medium" : ""}>
            {shippingCharge() === 0 ? "FREE" : formatPrice(shippingCharge())}
          </span>
        </div>
        {shippingCharge() > 0 && (
          <p className="text-xs text-plum">Add {formatPrice(499 - subtotal())} more to get free shipping</p>
        )}
        <div className="flex justify-between font-semibold text-charcoal text-base pt-2 border-t border-sand">
          <span>Total (pay on delivery)</span>
          <span className="text-plum">{formatPrice(total())}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 lg:pb-12">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl text-charcoal">Checkout</h1>
          <p className="text-sm text-taupe mt-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0" /> Under a minute · no payment now
          </p>
        </div>
        {!user && (
          <Link href="/login?next=/checkout" className="text-sm text-plum font-medium hover:underline">
            <span className="hidden sm:inline">Have an account? </span>Sign in
          </Link>
        )}
      </div>

      {/* Mobile: collapsible summary */}
      <div className="lg:hidden mb-5 bg-white rounded-2xl border border-sand">
        <button
          type="button"
          onClick={() => setShowSummary(!showSummary)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm"
        >
          <span className="flex items-center gap-2 text-plum font-medium">
            {showSummary ? "Hide" : "Show"} order summary
            <ChevronDown className={`w-4 h-4 transition-transform ${showSummary ? "rotate-180" : ""}`} />
          </span>
          <span className="font-semibold text-charcoal">{formatPrice(total())}</span>
        </button>
        {showSummary && <div className="px-4 pb-4">{Summary}</div>}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div className="space-y-6">
          {/* Delivery */}
          <section className="bg-white rounded-2xl border border-sand p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg text-charcoal">Where should we deliver?</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Mobile number" error={errors.customerPhone?.message}>
                <input
                  {...register("customerPhone")}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="tel-national"
                  placeholder="10-digit number"
                  className={`${field} ${errors.customerPhone ? "border-red-400" : "border-sand"}`}
                />
              </Field>
              <Field label="Full name" error={errors.customerName?.message}>
                <input
                  {...register("customerName")}
                  autoComplete="name"
                  placeholder="Your name"
                  className={`${field} ${errors.customerName ? "border-red-400" : "border-sand"}`}
                />
              </Field>
            </div>

            <Field
              label="Pincode"
              error={errors.pincode?.message}
              hint={
                pinOk && detectedState ? (
                  <span className="flex items-center gap-1 text-xs text-green-700 mt-1">
                    <Check className="w-3.5 h-3.5" /> We deliver to {detectedState} · arrives {deliveryWindow()}
                  </span>
                ) : null
              }
            >
              <input
                {...register("pincode")}
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                placeholder="6-digit pincode"
                className={`${field} sm:max-w-[220px] ${errors.pincode ? "border-red-400" : "border-sand"}`}
              />
            </Field>

            <Field label="Address" error={errors.addressLine1?.message}>
              <input
                {...register("addressLine1")}
                autoComplete="address-line1"
                placeholder="House no., building, street, area"
                className={`${field} ${errors.addressLine1 ? "border-red-400" : "border-sand"}`}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="City" error={errors.city?.message}>
                <input
                  {...register("city")}
                  autoComplete="address-level2"
                  placeholder="City"
                  className={`${field} ${errors.city ? "border-red-400" : "border-sand"}`}
                />
              </Field>
              <Field label="State" error={errors.state?.message}>
                <select
                  {...register("state")}
                  autoComplete="address-level1"
                  defaultValue=""
                  className={`${field} ${errors.state ? "border-red-400" : "border-sand"}`}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {INDIA_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Optional extras stay hidden unless wanted */}
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {!showEmail && (
                <button type="button" onClick={() => setShowEmail(true)} className="text-plum font-medium hover:underline">
                  + Add email for order updates
                </button>
              )}
              {!showNote && (
                <button type="button" onClick={() => setShowNote(true)} className="text-plum font-medium hover:underline">
                  + Add delivery note
                </button>
              )}
            </div>
            {showEmail && (
              <Field label="Email (optional)" error={errors.customerEmail?.message}>
                <input
                  {...register("customerEmail")}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`${field} ${errors.customerEmail ? "border-red-400" : "border-sand"}`}
                />
              </Field>
            )}
            {showNote && (
              <Field label="Delivery note (optional)">
                <input {...register("notes")} placeholder="Landmark, call before delivery…" className={`${field} border-sand`} />
              </Field>
            )}
          </section>

          {/* Payment */}
          <section className="bg-white rounded-2xl border border-sand p-5 sm:p-6">
            <h2 className="font-display text-lg text-charcoal mb-3">Payment</h2>
            <div className="flex items-start gap-3 rounded-xl border-2 border-plum bg-blush/20 p-4">
              <span className="mt-0.5 w-5 h-5 rounded-full border-2 border-plum flex items-center justify-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-plum" />
              </span>
              <div>
                <p className="font-semibold text-charcoal">Cash on delivery</p>
                <p className="text-sm text-taupe">Pay {formatPrice(total())} when it arrives. No advance payment.</p>
              </div>
            </div>
          </section>

          {/* Desktop CTA */}
          <div className="hidden lg:block">
            <button
              type="submit"
              disabled={placing}
              className="w-full bg-plum text-white rounded-full py-4 font-semibold text-lg hover:bg-plum-light transition-colors disabled:opacity-70"
            >
              {placing ? "Placing your order…" : `Place order · ${formatPrice(total())}`}
            </button>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-4 text-xs text-taupe">
              <span className="flex items-center gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> 7-day easy returns</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Dermatologist tested</span>
              <span className="flex items-center gap-1.5"><Truck className="w-3.5 h-3.5" /> Delivery in 3–5 days</span>
            </div>
          </div>
        </div>

        {/* Desktop summary */}
        <aside className="hidden lg:block bg-white rounded-2xl border border-sand p-6 sticky top-28">
          <h2 className="font-display text-lg text-charcoal mb-4">Your order</h2>
          {Summary}
        </aside>

        {/* Mobile sticky CTA */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-cream/95 backdrop-blur border-t border-sand p-3">
          <button
            type="submit"
            disabled={placing}
            className="w-full bg-plum text-white rounded-full py-3.5 font-semibold disabled:opacity-70"
          >
            {placing ? "Placing your order…" : `Place order · ${formatPrice(total())}`}
          </button>
        </div>
      </form>
    </div>
  );
}
