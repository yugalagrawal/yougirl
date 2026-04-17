import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import OrderStatusUpdater from "../_components/OrderStatusUpdater";
import { OrderStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

const statusBadgeColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-purple-100 text-purple-800",
  SHIPPED: "bg-orange-100 text-orange-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            select: { name: true, slug: true },
          },
        },
      },
      statusHistory: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/admin/orders"
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← Back to Orders
        </Link>
        <span className="text-gray-300">|</span>
        <h1 className="text-xl font-bold text-gray-900">
          Order {order.orderNumber}
        </h1>
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            statusBadgeColors[order.status] ?? "bg-gray-100 text-gray-800"
          }`}
        >
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Customer info */}
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Customer Details</h2>
          <dl className="space-y-1.5">
            <div className="flex gap-2">
              <dt className="text-xs text-gray-500 w-20 shrink-0">Name</dt>
              <dd className="text-sm text-gray-900">{order.customerName}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-xs text-gray-500 w-20 shrink-0">Email</dt>
              <dd className="text-sm text-gray-900">{order.customerEmail}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-xs text-gray-500 w-20 shrink-0">Phone</dt>
              <dd className="text-sm text-gray-900">{order.customerPhone}</dd>
            </div>
          </dl>
        </div>

        {/* Shipping address */}
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Shipping Address</h2>
          <address className="not-italic text-sm text-gray-900 leading-relaxed">
            {order.addressLine1}
            {order.addressLine2 && <>, {order.addressLine2}</>}
            <br />
            {order.city}, {order.state} – {order.pincode}
          </address>
        </div>
      </div>

      {/* Order items */}
      <div className="bg-white rounded-lg border border-gray-200 mb-4">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">
            Items ({order.items.length})
          </h2>
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Product
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Qty
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Unit Price
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase px-4 py-3">
                Line Total
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-sm border-t border-gray-100 font-medium text-gray-900">
                  {item.productName}
                </td>
                <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                  {item.quantity}
                </td>
                <td className="px-4 py-3 text-sm border-t border-gray-100 text-gray-600">
                  ₹{Number(item.unitPrice).toFixed(2)}
                </td>
                <td className="px-4 py-3 text-sm border-t border-gray-100 font-medium text-gray-900">
                  ₹{Number(item.lineTotal).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="border-t border-gray-200 px-5 py-4 space-y-1.5">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span>₹{Number(order.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Shipping</span>
            <span>₹{Number(order.shippingCharge).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold text-gray-900 border-t border-gray-100 pt-1.5">
            <span>Total</span>
            <span>₹{Number(order.total).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Status updater */}
      <div className="mb-4">
        <OrderStatusUpdater
          orderId={order.id}
          currentStatus={order.status as OrderStatus}
        />
      </div>

      {/* Order metadata */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Order Info</h2>
        <dl className="space-y-1.5">
          <div className="flex gap-2">
            <dt className="text-xs text-gray-500 w-28 shrink-0">Created</dt>
            <dd className="text-sm text-gray-900">{formatDate(order.createdAt)}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-xs text-gray-500 w-28 shrink-0">Last Updated</dt>
            <dd className="text-sm text-gray-900">{formatDate(order.updatedAt)}</dd>
          </div>
          {order.notes && (
            <div className="flex gap-2">
              <dt className="text-xs text-gray-500 w-28 shrink-0">Notes</dt>
              <dd className="text-sm text-gray-900">{order.notes}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Status history */}
      {order.statusHistory.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-5 mt-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Status History</h2>
          <div className="space-y-2">
            {order.statusHistory.map((h) => (
              <div key={h.id} className="flex items-center gap-3 text-sm">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    statusBadgeColors[h.status] ?? "bg-gray-100 text-gray-800"
                  }`}
                >
                  {h.status}
                </span>
                <span className="text-gray-400 text-xs">{formatDate(h.createdAt)}</span>
                {h.note && <span className="text-gray-600">{h.note}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
