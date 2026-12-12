"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ShoppingBag, Menu, X, Sparkles, User, Search } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore, useHydrated } from "@/stores/authStore";

const NAV = [
  { href: "/products", label: "Shop All" },
  { href: "/categories/cleansers", label: "Cleansers" },
  { href: "/categories/serums", label: "Serums" },
  { href: "/categories/moisturizers", label: "Moisturizers" },
];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { toggleCart, itemCount } = useCartStore();
  const { user, signOut } = useAuthStore();
  const hydrated = useHydrated();
  const count = hydrated ? itemCount() : 0;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/products?q=${encodeURIComponent(q.trim())}`);
  };

  const initial = (user?.name ?? "?").charAt(0).toUpperCase();
  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Announcement bar (scrolls away) */}
      <div className="bg-plum text-cream/90 text-[11px] sm:text-xs tracking-wide text-center py-2 px-4">
        <span className="font-semibold text-white">Sample D2C store</span> by YProjects
        <span className="hidden sm:inline"> · Free shipping above ₹499 · Cash on delivery</span>
        <span className="mx-1.5 text-cream/40">|</span>
        <a href="https://yprojects.in/#contact" className="underline underline-offset-2 text-white hover:text-blush font-medium">
          Get your own store →
        </a>
      </div>

      <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur-md border-b border-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center h-16 lg:h-[72px]">
            {/* Left: nav (desktop) / menu button (mobile) */}
            <div className="flex items-center">
              <button
                className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-sand transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <nav className="hidden lg:flex items-center gap-7">
                {NAV.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={`text-sm font-medium transition-colors ${
                      isActive(l.href) ? "text-plum" : "text-charcoal/70 hover:text-plum"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Center: logo */}
            <Link href="/" className="flex flex-col items-center leading-none">
              <span className="font-display text-2xl lg:text-[28px] text-plum font-bold tracking-tight">YouGirl</span>
              <span className="text-[9px] text-taupe tracking-[0.28em] uppercase mt-0.5">Organic Skincare</span>
            </Link>

            {/* Right: actions */}
            <div className="flex items-center justify-end gap-1 sm:gap-2">
              <Link
                href="/quiz"
                className="hidden md:inline-flex items-center gap-1.5 text-sm font-semibold text-plum border border-plum/25 px-4 py-2 rounded-full hover:bg-plum hover:text-white transition-colors mr-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Find my routine
              </Link>

              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-xl hover:bg-sand transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5 text-charcoal" />
              </button>

              {/* Account */}
              <div className="relative" ref={menuRef}>
                {hydrated && user ? (
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="w-8 h-8 rounded-full bg-plum text-white text-xs font-bold flex items-center justify-center hover:bg-plum/85 transition-colors"
                    aria-label="Account menu"
                  >
                    {initial}
                  </button>
                ) : (
                  <Link href="/login" className="p-2 rounded-xl hover:bg-sand transition-colors block" aria-label="Sign in">
                    <User className="w-5 h-5 text-charcoal" />
                  </Link>
                )}
                {menuOpen && user && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-sand shadow-lg py-2 z-50">
                    <div className="px-4 py-3 border-b border-sand">
                      <p className="text-sm font-bold text-charcoal truncate">{user.name}</p>
                      <p className="text-xs text-taupe truncate mt-0.5">{user.identifier}</p>
                    </div>
                    <Link href="/account/orders" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-cream">
                      My Orders
                    </Link>
                    <Link href="/help" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-cream">
                      Need Help
                    </Link>
                    <div className="border-t border-sand mt-1 pt-1">
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          signOut();
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button onClick={toggleCart} className="relative p-2 rounded-xl hover:bg-sand transition-colors" aria-label="Open cart">
                <ShoppingBag className="w-5 h-5 text-charcoal" />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-plum text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {count > 9 ? "9+" : count}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search drawer */}
          {searchOpen && (
            <form onSubmit={submitSearch} className="pb-4">
              <div className="relative max-w-xl mx-auto">
                <Search className="w-4 h-4 text-taupe absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search serums, cleansers, ingredients…"
                  className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-sand text-sm focus:outline-none focus:border-plum"
                />
              </div>
            </form>
          )}

          {/* Mobile nav */}
          {mobileOpen && (
            <div className="lg:hidden pb-4 border-t border-sand pt-3 space-y-1">
              {NAV.map((l) => (
                <Link key={l.href} href={l.href} className="block px-3 py-2.5 text-sm text-charcoal hover:bg-sand rounded-lg">
                  {l.label}
                </Link>
              ))}
              <Link href="/quiz" className="flex items-center gap-2 mt-2 px-4 py-3 bg-plum text-white rounded-xl text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                Find my routine — take the skin quiz
              </Link>
              {!user && (
                <Link href="/login" className="block px-3 py-2.5 text-sm text-charcoal hover:bg-sand rounded-lg">
                  Sign in / Create account
                </Link>
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
