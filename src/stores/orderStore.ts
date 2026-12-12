"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OrderStatus } from "@/lib/enums";

export interface DemoOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  items: { productName: string; slug: string; quantity: number; unitPrice: number; lineTotal: number }[];
  subtotal: number;
  shippingCharge: number;
  total: number;
}

interface OrderStore {
  orders: DemoOrder[];
  addOrder: (o: Omit<DemoOrder, "id" | "orderNumber" | "createdAt" | "status">) => DemoOrder;
}

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (o) => {
        const n = get().orders.length + 1;
        const order: DemoOrder = {
          ...o,
          id: crypto.randomUUID(),
          orderNumber: `YG-${new Date().getFullYear()}-${String(1000 + n)}`,
          createdAt: new Date().toISOString(),
          status: "CONFIRMED",
        };
        set((s) => ({ orders: [order, ...s.orders] }));
        return order;
      },
    }),
    { name: "yougirl-demo-orders" }
  )
);
