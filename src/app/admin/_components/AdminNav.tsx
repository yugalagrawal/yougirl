"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/admin/orders", label: "Orders", icon: "📦" },
  { href: "/admin/products", label: "Products", icon: "🧴" },
  { href: "/admin/customers", label: "Customers", icon: "👥" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 p-4">
      <div className="mb-6 px-2">
        <h1 className="text-lg font-bold text-gray-900">Admin Panel</h1>
        <p className="text-xs text-gray-500">YouGirl</p>
      </div>

      {navLinks.map((link) => {
        const isActive = pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-[#4A2942] text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        );
      })}

      <div className="mt-auto pt-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <span>←</span>
          <span>Back to site</span>
        </Link>
      </div>
    </nav>
  );
}
