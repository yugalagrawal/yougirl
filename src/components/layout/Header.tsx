"use client";

import Link from "next/link";
import { useCartStore } from "@/stores/cartStore";
import { ShoppingBag, Menu, X, Sparkles, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";

export function Header() {
  const { toggleCart, itemCount } = useCartStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const count = itemCount();
  const { data: session, status } = useSession();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click-outside handler
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const userInitial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : session?.user?.email
    ? session.user.email.charAt(0).toUpperCase()
    : "?";

  return (
    <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur-md border-b border-sand">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex flex-col leading-none">
            <span className="font-display text-2xl text-plum font-bold tracking-tight">
              YouGirl
            </span>
            <span className="text-[10px] text-taupe tracking-widest uppercase -mt-0.5">
              Organic Skincare
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/products"
              className="text-sm text-taupe hover:text-plum transition-colors font-medium"
            >
              All Products
            </Link>
            <Link
              href="/categories/cleansers"
              className="text-sm text-taupe hover:text-plum transition-colors font-medium"
            >
              Cleansers
            </Link>
            <Link
              href="/categories/serums"
              className="text-sm text-taupe hover:text-plum transition-colors font-medium"
            >
              Serums
            </Link>
            <Link
              href="/categories/moisturizers"
              className="text-sm text-taupe hover:text-plum transition-colors font-medium"
            >
              Moisturizers
            </Link>
            <Link
              href="/quiz"
              className="flex items-center gap-1.5 text-sm font-semibold text-plum bg-blush px-4 py-2 rounded-full hover:bg-blush/80 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Skin Quiz
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Auth area */}
            {status !== "loading" && (
              <>
                {!session ? (
                  <Link
                    href="/login"
                    className="hidden md:flex items-center gap-1.5 text-sm text-taupe hover:text-plum transition-colors font-medium px-2 py-1 rounded-lg hover:bg-sand"
                  >
                    <User className="w-4 h-4" />
                    Sign In
                  </Link>
                ) : (
                  <div className="relative hidden md:block" ref={dropdownRef}>
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="w-8 h-8 rounded-full bg-plum text-white text-xs font-bold flex items-center justify-center hover:bg-plum/80 transition-colors focus:outline-none focus:ring-2 focus:ring-plum/30"
                      aria-label="Account menu"
                    >
                      {userInitial}
                    </button>

                    {dropdownOpen && (
                      <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-[#E8DDD0] shadow-lg py-2 z-50">
                        {/* User info */}
                        <div className="px-4 py-3 border-b border-[#E8DDD0]">
                          <p className="text-sm font-bold text-[#1A1A1A] truncate">
                            {session.user?.name ?? "Account"}
                          </p>
                          <p className="text-xs text-[#8C7B6E] truncate mt-0.5">
                            {session.user?.email}
                          </p>
                        </div>

                        <div className="py-1">
                          <Link
                            href="/account/orders"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-sm text-[#1A1A1A] hover:bg-[#FAF7F2] transition-colors"
                          >
                            My Orders
                          </Link>
                          <Link
                            href="/help"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-sm text-[#1A1A1A] hover:bg-[#FAF7F2] transition-colors"
                          >
                            Need Help
                          </Link>
                        </div>

                        <div className="border-t border-[#E8DDD0] py-1">
                          <button
                            onClick={() => { setDropdownOpen(false); signOut(); }}
                            className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Cart */}
            <button
              onClick={toggleCart}
              className="relative p-2 rounded-xl hover:bg-sand transition-colors"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-5 h-5 text-charcoal" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-plum text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>

            {/* Mobile menu */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-sand transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? (
                <X className="w-5 h-5 text-charcoal" />
              ) : (
                <Menu className="w-5 h-5 text-charcoal" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-sand space-y-1">
            {[
              { href: "/products", label: "All Products" },
              { href: "/categories/cleansers", label: "Cleansers" },
              { href: "/categories/serums", label: "Serums" },
              { href: "/categories/moisturizers", label: "Moisturizers" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 text-sm text-taupe hover:text-plum hover:bg-sand rounded-lg transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/quiz"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 mx-4 mt-2 px-4 py-2.5 bg-plum text-white rounded-xl text-sm font-medium"
            >
              <Sparkles className="w-4 h-4" />
              Take the Skin Quiz
            </Link>

            {/* Mobile auth links */}
            <div className="border-t border-sand pt-2 mt-2">
              {!session ? (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-taupe hover:text-plum hover:bg-sand rounded-lg transition-colors"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </Link>
              ) : (
                <>
                  <div className="px-4 py-2">
                    <p className="text-xs font-semibold text-[#1A1A1A]">{session.user?.name}</p>
                    <p className="text-xs text-taupe">{session.user?.email}</p>
                  </div>
                  <Link
                    href="/account/orders"
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-2.5 text-sm text-taupe hover:text-plum hover:bg-sand rounded-lg transition-colors"
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/help"
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-2.5 text-sm text-taupe hover:text-plum hover:bg-sand rounded-lg transition-colors"
                  >
                    Need Help
                  </Link>
                  <button
                    onClick={() => { setMobileOpen(false); signOut(); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
