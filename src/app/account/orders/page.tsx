import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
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
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const orders = await prisma.order.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        { customerEmail: session.user.email! },
      ],
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);

  return (
    <main className="min-h-screen bg-[#FAF7F2] py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#4A2942]">My Orders</h1>
          <p className="text-sm text-[#8C7B6E] mt-1">Hello, {session.user.name ?? session.user.email} 👋</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E8DDD0] p-12 text-center space-y-4">
            <div className="text-5xl">🛍️</div>
            <h2 className="text-xl font-semibold text-[#1A1A1A]">No orders yet</h2>
            <p className="text-[#8C7B6E] text-sm">Your order history will appear here once you make your first purchase.</p>
            <Link
              href="/products"
              className="inline-block mt-4 px-6 py-2.5 bg-[#4A2942] text-white rounded-xl font-semibold text-sm hover:bg-[#3a1f33] transition-colors"
            >
              Start shopping →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#E8DDD0] p-6 hover:border-[#4A2942]/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <p className="font-bold text-[#4A2942] text-lg">{order.orderNumber}</p>
                    <p className="text-xs text-[#8C7B6E]">{formatDate(order.createdAt)}</p>
                    <p className="text-sm text-[#1A1A1A] mt-1">
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                      {" · "}
                      <span className="font-semibold">₹{Number(order.total).toFixed(0)}</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <StatusBadge status={order.status} />
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="text-xs font-semibold text-[#4A2942] hover:underline"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
