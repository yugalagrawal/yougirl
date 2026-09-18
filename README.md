# YouGirl

A full D2C skincare eCommerce site, built solo end-to-end — catalog to checkout to admin panel — as a product + build exercise in shipping a real online store for ₹0/month.

## Features

- **AI-powered Skin Quiz** — a scoring engine (`src/lib/quiz-engine.ts`) that ranks the entire catalog against your skin type, concerns, allergies, texture preferences, and budget, with a plain-English reason for every recommendation
- **Full product catalog** with filters by skin type, concern, and category
- **COD checkout** — a complete cart → checkout → order-confirmation flow with no payment gateway required
- **Auth** — email/password, Google SSO, and magic-link login via NextAuth
- **Admin panel** — manage products, orders, and customers, with image uploads to Cloudinary
- **Search** powered by Algolia
- **Order history & tracking** per account
- **Transactional email** via Resend, and Redis for caching

## Stack

Next.js (App Router) · TypeScript · Prisma + PostgreSQL · NextAuth · Algolia · Cloudinary · Redis · Resend · Tailwind CSS

## Running locally

```bash
npm install
npm run dev
```

See [BUILDLOG.md](./BUILDLOG.md) for a full, decision-by-decision writeup of how this was built.
