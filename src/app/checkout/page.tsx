"use client";

import { useCartStore } from "@/stores/cartStore";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckoutSchema, CheckoutInput } from "@/lib/validators/checkout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Package, Truck } from "lucide-react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

const INDIA_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh",
  "Chandigarh","Puducherry",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shippingCharge, total, clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { data: session, status } = useSession();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(CheckoutSchema),
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/checkout");
    }
  }, [status, router]);

  // Pre-fill name and email from session
  useEffect(() => {
    if (session?.user) {
      if (session.user.email) setValue("customerEmail", session.user.email);
      if (session.user.name) setValue("customerName", session.user.name);
    }
  }, [session, setValue]);

  // Show nothing while checking auth or redirecting
  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-8 h-8 border-2 border-plum border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-taupe text-sm">Checking your account…</p>
      </div>
    );
  }

  const onSubmit = async (data: CheckoutInput) => {
    if (items.length === 0) return;
    setIsSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setServerError(result.error ?? "Something went wrong. Please try again.");
        return;
      }

      clearCart();
      router.push(`/checkout/confirmation?order=${result.orderId}`);
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <Package className="w-16 h-16 text-sand mx-auto mb-4" />
        <h2 className="font-display text-2xl text-charcoal mb-2">Your bag is empty</h2>
        <p className="text-taupe mb-6">Add some products before checking out.</p>
        <Button asChild>
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display text-3xl text-charcoal mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-3 space-y-8">

          {/* Personal info */}
          <section>
            <h2 className="font-display text-xl text-charcoal mb-5 flex items-center gap-2">
              <span className="w-7 h-7 bg-plum text-white text-sm rounded-full flex items-center justify-center font-sans font-bold">1</span>
              Contact Details
            </h2>
            <div className="space-y-4">
              <Input
                label="Full Name"
                id="customerName"
                placeholder="Priya Sharma"
                error={errors.customerName?.message}
                {...register("customerName")}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Email Address"
                    id="customerEmail"
                    type="email"
                    placeholder="priya@email.com"
                    readOnly={!!session?.user?.email}
                    className={session?.user?.email ? "bg-sand/60 cursor-not-allowed" : ""}
                    error={errors.customerEmail?.message}
                    {...register("customerEmail")}
                  />
                  {session?.user?.email && (
                    <p className="text-xs text-taupe mt-1">
                      ✓ Signed in as <strong>{session.user.email}</strong>
                    </p>
                  )}
                </div>
                <Input
                  label="Mobile Number"
                  id="customerPhone"
                  type="tel"
                  placeholder="9876543210"
                  error={errors.customerPhone?.message}
                  {...register("customerPhone")}
                />
              </div>
            </div>
          </section>

          {/* Delivery address */}
          <section>
            <h2 className="font-display text-xl text-charcoal mb-5 flex items-center gap-2">
              <span className="w-7 h-7 bg-plum text-white text-sm rounded-full flex items-center justify-center font-sans font-bold">2</span>
              <MapPin className="w-4 h-4" />
              Delivery Address
            </h2>
            <div className="space-y-4">
              <Input
                label="Address Line 1"
                id="addressLine1"
                placeholder="Flat/House No, Building, Street"
                error={errors.addressLine1?.message}
                {...register("addressLine1")}
              />
              <Input
                label="Address Line 2 (optional)"
                id="addressLine2"
                placeholder="Area, Landmark"
                error={errors.addressLine2?.message}
                {...register("addressLine2")}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  id="city"
                  placeholder="Mumbai"
                  error={errors.city?.message}
                  {...register("city")}
                />
                <Input
                  label="Pincode"
                  id="pincode"
                  placeholder="400001"
                  maxLength={6}
                  error={errors.pincode?.message}
                  {...register("pincode")}
                />
              </div>
              {/* State dropdown */}
              <div className="flex flex-col gap-1">
                <label htmlFor="state" className="text-sm font-medium text-charcoal">State</label>
                <select
                  id="state"
                  className="w-full px-4 py-3 rounded-xl border border-sand bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-plum/30 focus:border-plum transition-all"
                  {...register("state")}
                >
                  <option value="">Select state</option>
                  {INDIA_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {errors.state && <p className="text-xs text-red-500">{errors.state.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="notes" className="text-sm font-medium text-charcoal">
                  Delivery Notes <span className="text-taupe font-normal">(optional)</span>
                </label>
                <textarea
                  id="notes"
                  placeholder="E.g. Leave at door, call before delivery..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-sand bg-white text-charcoal placeholder:text-taupe/60 focus:outline-none focus:ring-2 focus:ring-plum/30 focus:border-plum transition-all resize-none"
                  {...register("notes")}
                />
              </div>
            </div>
          </section>

          {/* Payment */}
          <section>
            <h2 className="font-display text-xl text-charcoal mb-4 flex items-center gap-2">
              <span className="w-7 h-7 bg-plum text-white text-sm rounded-full flex items-center justify-center font-sans font-bold">3</span>
              Payment
            </h2>
            <div className="bg-blush/40 border border-blush rounded-2xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-plum rounded-xl flex items-center justify-center flex-shrink-0">
                <Truck className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-charcoal">Cash on Delivery</p>
                <p className="text-sm text-taupe mt-1">
                  Pay <strong className="text-plum">{formatPrice(total())}</strong> in cash when your order arrives.
                  No online payment required.
                </p>
              </div>
            </div>
          </section>

          {serverError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
              {serverError}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Place Order — {formatPrice(total())} COD
          </Button>
        </form>

        {/* Order Summary */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="font-display text-lg text-charcoal mb-5">Order Summary</h3>

            <div className="space-y-3 mb-5">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3 items-center">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-sand flex-shrink-0">
                    {item.imageUrl && (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="56px" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal line-clamp-1">{item.name}</p>
                    <p className="text-xs text-taupe">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-plum">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-sand">
              <div className="flex justify-between text-sm text-taupe">
                <span>Subtotal</span><span>{formatPrice(subtotal())}</span>
              </div>
              <div className="flex justify-between text-sm text-taupe">
                <span>Shipping</span>
                <span className={shippingCharge() === 0 ? "text-sage font-medium" : ""}>
                  {shippingCharge() === 0 ? "FREE" : formatPrice(shippingCharge())}
                </span>
              </div>
              <div className="flex justify-between font-bold text-charcoal text-base pt-2 border-t border-sand">
                <span>Total (COD)</span>
                <span className="text-plum">{formatPrice(total())}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
