import Link from "next/link";
import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-charcoal text-cream mt-24">
      {/* Sample-site call to action */}
      <div className="border-b border-cream/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-blush mb-2">You&apos;re browsing a sample</p>
            <h3 className="font-display text-2xl sm:text-3xl text-white mb-2">Want a store like this for your brand?</h3>
            <p className="text-cream/65 text-sm leading-relaxed">
              YouGirl is a demo D2C skincare website built by YProjects: catalog, skin quiz, cart, checkout and
              OTP login, all fully working. Every product, review and order here is sample data. We design and build
              the real thing for your brand.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a href="https://yprojects.in/#contact" className="bg-white text-plum px-6 py-3 rounded-full font-semibold text-sm hover:bg-blush transition-colors">
              Get your own store
            </a>
            <a href="https://yprojects.in" className="border border-cream/25 text-white px-6 py-3 rounded-full font-semibold text-sm hover:border-white transition-colors">
              Explore YProjects
            </a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <h3 className="font-display text-2xl text-white mb-3">YouGirl</h3>
            <p className="text-cream/60 text-sm leading-relaxed max-w-xs">
              Organic skincare crafted exclusively for women&apos;s skin. Pure ingredients,
              science-backed formulas, real results.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a
                href="#"
                className="w-9 h-9 bg-cream/10 rounded-full flex items-center justify-center hover:bg-plum transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-widest">
              Shop
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: "/products", label: "All Products" },
                { href: "/categories/cleansers", label: "Cleansers" },
                { href: "/categories/serums", label: "Serums" },
                { href: "/categories/moisturizers", label: "Moisturizers" },
                { href: "/quiz", label: "Skin Quiz" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream/60 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-widest">
              Info
            </h4>
            <ul className="space-y-2.5 text-sm text-cream/60">
              <li>Cash on Delivery — All India</li>
              <li>Free shipping above ₹499</li>
              <li>No animal testing, ever</li>
              <li className="mt-4">
                <a href="mailto:yprojects.admin@gmail.com" className="hover:text-white transition-colors">
                  yprojects.admin@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-cream/40">
          <p>© {new Date().getFullYear()} YouGirl. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-blush fill-blush" /> for your skin
          </p>
        </div>
      </div>
    </footer>
  );
}
