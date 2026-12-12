<div align="center">

# YouGirl

**A full D2C skincare store, built solo from catalog to admin panel, running at ₹0/month.**

[Live store](https://yougirl.vercel.app) · [Build log](./BUILDLOG.md)

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-2d3748?logo=prisma&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?logo=postgresql&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind-38bdf8?logo=tailwindcss&logoColor=white)

</div>

**The product idea:** skincare shoppers do not know what suits their skin, so the skin quiz does the choosing: it ranks the whole catalog against skin type, concerns, allergies and budget, and explains every pick in plain English. Cash on delivery removes the payment-gateway barrier for first-time buyers.

> **Sample site branch.** This branch (`sample-site`) is the database-free demo that runs at https://yougirl.yprojects.in. Catalog is static JSON, cart/orders/login run in the browser (demo OTP: any 6 digits). The full Prisma + Supabase store lives on `main`.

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

No database or environment variables are needed on this branch.

See [BUILDLOG.md](./BUILDLOG.md) for a full, decision-by-decision writeup of how the original store was built.
