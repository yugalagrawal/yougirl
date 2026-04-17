import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

const statusBadgeColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-purple-100 text-purple-800",
  SHIPPED: "bg-orange-100 text-orange-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: { product: { select: { name: true } } },
      },
    },
  });

  const totalOrders = orders.length;
  const pendingCount = orders.filter((o) => o.status === "PENDING").length;
  const shippedCount = orders.filter((o) => o.status === "SHIPPED").length;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-sm text-gray-500 mt-1">Manage customer orders</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">Total Orders</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">Pending</p>
          <p className="text-3xl font-bold text-yellow-600 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">Shipped</p>
          <p className="text-3xl font-bold text-orange-600 mt-1">{shippedCount}</p>
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Order #
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Customer
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Items
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Total
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Status
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Date
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-500">
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm border-t border-gray-100 font-mono font-medium text-gray-900">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100">
                    <div className="font-medium text-gray-900">{order.customerName}</div>
                    <div className="text-gray-500 text-xs">{order.customerEmail}</div>
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                    {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    <div className="text-xs text-gray-400">
                      {order.items
                        .map((item) => item.product?.name ?? item.productName)
                        .slice(0, 2)
                        .join(", ")}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100 font-medium text-gray-900">
                    ₹{Number(order.total).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        statusBadgeColors[order.status] ?? "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-sm border-t border-gray-100">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="bg-[#4A2942] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#4A2942]/90 transition-colors"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
