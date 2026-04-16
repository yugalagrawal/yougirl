import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { OrderStatus } from "@prisma/client";

function StatusBadge({ status }: { status: OrderStatus }) {
  const config: Record<OrderStatus, { label: string; className: string }> = {
    PENDING:    { label: "Pending",    className: "bg-amber-100 text-amber-800" },
    CONFIRMED:  { label: "Confirmed",  className: "bg-blue-100 text-blue-800" },
    PROCESSING: { label: "Processing", className: "bg-violet-100 text-violet-800" },
    SHIPPED:    { label: "Shipped",    className: "bg-indigo-100 text-indigo-800" },
    DELIVERED:  { label: "Delivered",  className: "bg-green-100 text-green-800" },
    CANCELLED:  { label: "Cancelled",  className: "bg-red-100 text-red-800" },
  };
  const { label, className } = config[status] ?? config.PENDING;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}

const TIMELINE_STEPS: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: {
      id,
      OR: [
        { userId: session.user.id },
        { customerEmail: session.user.email! },
      ],
    },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) notFound();

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);

  const formatDateTime = (date: Date) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    }).format(date);

  const historyMap = new Map(order.statusHistory.map((h) => [h.status, h]));
  const currentStepIndex = TIMELINE_STEPS.indexOf(order.status as OrderStatus);
  const isCancelled = order.status === "CANCELLED";

  return (
    <main className="min-h-screen bg-[#FAF7F2] py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Back */}
        <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-sm text-[#8C7B6E] hover:text-[#4A2942]">
          ← Back to orders
        </Link>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-[#E8DDD0] p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-[#4A2942]">{order.orderNumber}</h1>
              <p className="text-sm text-[#8C7B6E] mt-1">Placed on {formatDate(order.createdAt)}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
        </div>

        {/* Status Timeline */}
        <div className="bg-white rounded-2xl border border-[#E8DDD0] p-6">
          <h2 className="font-semibold text-[#1A1A1A] mb-6">Order Status</h2>

          {isCancelled ? (
            <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-200">
              <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center text-red-700 font-bold text-sm flex-shrink-0">✕</div>
              <div>
                <p className="font-semibold text-red-700">Order Cancelled</p>
                {historyMap.get("CANCELLED") && (
                  <p className="text-xs text-red-500 mt-0.5">{formatDateTime(historyMap.get("CANCELLED")!.createdAt)}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* Connecting line */}
              <div className="absolute top-4 left-4 w-[calc(100%-2rem)] h-0.5 bg-[#E8DDD0]" style={{ zIndex: 0 }} />
              <div
                className="absolute top-4 left-4 h-0.5 bg-[#4A2942] transition-all duration-500"
                style={{
                  width: currentStepIndex >= 0
                    ? `calc(${(currentStepIndex / (TIMELINE_STEPS.length - 1)) * 100}% * (100% - 2rem) / 100%)`
                    : "0",
                  zIndex: 1,
                }}
              />
              <div className="relative flex justify-between" style={{ zIndex: 2 }}>
                {TIMELINE_STEPS.map((step, idx) => {
                  const historyEntry = historyMap.get(step);
                  const isCompleted = currentStepIndex > idx;
                  const isCurrent = currentStepIndex === idx;

                  return (
                    <div key={step} className="flex flex-col items-center gap-2 flex-1">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                          isCompleted
                            ? "bg-[#4A2942] border-[#4A2942] text-white"
                            : isCurrent
                            ? "bg-white border-[#4A2942] text-[#4A2942]"
                            : "bg-white border-[#E8DDD0] text-[#B8A89A]"
                        }`}
                      >
                        {isCompleted ? "✓" : idx + 1}
                      </div>
                      <div className="text-center">
                        <p className={`text-[10px] font-semibold leading-tight ${isCurrent || isCompleted ? "text-[#4A2942]" : "text-[#B8A89A]"}`}>
                          {step.charAt(0) + step.slice(1).toLowerCase()}
                        </p>
                        {historyEntry && (
                          <p className="text-[9px] text-[#8C7B6E] mt-0.5 leading-tight">
                            {formatDate(historyEntry.createdAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="bg-white rounded-2xl border border-[#E8DDD0] p-6">
          <h2 className="font-semibold text-[#1A1A1A] mb-4">Items Ordered</h2>
          <div className="divide-y divide-[#E8DDD0]">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {item.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt={item.productName} className="w-12 h-12 rounded-lg object-cover bg-[#FAF7F2]" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-[#1A1A1A]">{item.productName}</p>
                    <p className="text-xs text-[#8C7B6E]">Qty: {item.quantity} × ₹{Number(item.unitPrice).toFixed(0)}</p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-[#4A2942] shrink-0">₹{Number(item.lineTotal).toFixed(0)}</p>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-4 pt-4 border-t border-[#E8DDD0] space-y-1.5">
            <div className="flex justify-between text-sm text-[#8C7B6E]">
              <span>Subtotal</span>
              <span>₹{Number(order.subtotal).toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-sm text-[#8C7B6E]">
              <span>Shipping</span>
              <span>{Number(order.shippingCharge) === 0 ? "Free" : `₹${Number(order.shippingCharge).toFixed(0)}`}</span>
            </div>
            <div className="flex justify-between font-bold text-[#1A1A1A] text-base pt-1">
              <span>Total</span>
              <span className="text-[#4A2942]">₹{Number(order.total).toFixed(0)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="bg-white rounded-2xl border border-[#E8DDD0] p-6">
          <h2 className="font-semibold text-[#1A1A1A] mb-3">Delivery Address</h2>
          <div className="text-sm text-[#8C7B6E] space-y-0.5">
            <p className="font-medium text-[#1A1A1A]">{order.customerName}</p>
            <p>{order.addressLine1}{order.addressLine2 ? `, ${order.addressLine2}` : ""}</p>
            <p>{order.city}, {order.state} — {order.pincode}</p>
            <p className="mt-1">{order.customerPhone}</p>
          </div>
        </div>

        {/* Help CTA */}
        <div className="text-center pb-4">
          <Link
            href={`/help?order=${order.orderNumber}`}
            className="inline-block px-6 py-3 border-2 border-[#4A2942] text-[#4A2942] rounded-xl font-semibold text-sm hover:bg-[#4A2942] hover:text-white transition-colors"
          >
            Need help with this order?
          </Link>
        </div>
      </div>
    </main>
  );
}
