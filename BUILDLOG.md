# How I Built YouGirl — A Complete Build Log

> Written for someone who has never built a full-stack web app before.
> Every decision explained. Every problem documented. Every fix described.

---

## Table of Contents

1. [What Is YouGirl?](#1-what-is-yougirl)
2. [The Goal: Zero Budget, Full Product](#2-the-goal-zero-budget-full-product)
3. [What Is Claude Code?](#3-what-is-claude-code)
4. [Tech Stack — And Why Each Choice Was Made](#4-tech-stack--and-why-each-choice-was-made)
5. [Project Structure Explained](#5-project-structure-explained)
6. [Setting Up the Project](#6-setting-up-the-project)
7. [Database Design](#7-database-design)
8. [Authentication System](#8-authentication-system)
9. [Product Catalog](#9-product-catalog)
10. [Cart Architecture](#10-cart-architecture)
11. [Checkout and COD Order Flow](#11-checkout-and-cod-order-flow)
12. [UI Design System](#12-ui-design-system)
13. [Animated Hero Section](#13-animated-hero-section)
14. [Deployment to Vercel](#14-deployment-to-vercel)
15. [Problems Encountered & How They Were Fixed](#15-problems-encountered--how-they-were-fixed)

---

## 1. What Is YouGirl?

YouGirl is a **D2C (Direct-to-Consumer) organic skincare eCommerce website** targeted at Gen-Z Indian women. It sells 30 products across 3 categories — Cleansers, Serums, and Moisturizers.

Key features:
- **Full product catalog** with filters (skin type, concern, category)
- **AI-powered Skin Quiz** that recommends products based on your skin profile
- **COD (Cash on Delivery) checkout** — no payment gateway needed
- **User accounts** with email/password, Google SSO, and magic link login
- **Order history** and order tracking per account
- **Animated, modern homepage** built for Gen-Z aesthetics

The entire site is hosted on the internet at **https://yougirl.vercel.app** and costs **₹0/month** to run.

---

## 2. The Goal: Zero Budget, Full Product

The challenge was to build a complete, production-ready eCommerce website spending absolutely nothing. Here's how that was achieved:

| What we need | Free solution used |
|---|---|
| Database (PostgreSQL) | Supabase (500MB free) |
| Hosting | Vercel Hobby (free forever) |
| Image storage & CDN | Cloudinary (25 credits/month free) |
| Fast session cache | Upstash Redis (10K commands/day free) |
| Email sending | Resend (3,000 emails/month free) |
| Product search | Algolia (10K records free) |
| Code repository | GitHub (free) |

**Total monthly cost: ₹0**

---

## 3. What Is Claude Code?

Claude Code is an **AI coding assistant** made by Anthropic. Instead of writing every line of code yourself, you describe what you want to build in plain English, and Claude writes the code, explains every decision, and guides you step by step through building it.

Think of it like having a senior software engineer sitting next to you who:
- Writes all the code
- Explains why each decision is made
- Debugs errors when they appear
- Knows all the best practices

This entire YouGirl website was built through a conversation with Claude Code — the user described the idea, and Claude built it piece by piece, explaining every part.

---

## 4. Tech Stack — And Why Each Choice Was Made

### What is a "tech stack"?
A tech stack is simply the collection of tools and technologies you use to build a website. Think of it like choosing your kitchen equipment before cooking — the right tools make the job easier.

---

### Next.js 15 (Frontend + Backend framework)

**What it is:** Next.js is a framework built on top of React (a JavaScript library for building UIs). It's the most popular way to build modern websites.

**Why not plain React?**
Plain React only runs in the browser — if a user visits your product page, their browser downloads React and then builds the page. This means:
- Google can't easily read your page for SEO (bad for ranking)
- Users see a blank screen for a moment while JavaScript loads

Next.js solves this with **Server-Side Rendering (SSR)** — the page is built on the server before it reaches the user's browser. The page loads faster and Google can index it perfectly.

**Bonus:** Next.js also lets you write **API routes** — so your backend (database queries, order creation) lives in the same project. No separate server needed.

---

### TypeScript (Programming language)

**What it is:** TypeScript is JavaScript with types. When you write `const price = "hello"` and then try to multiply it by 2, TypeScript tells you immediately that this is wrong — before your app even runs.

**Why not plain JavaScript?**
JavaScript lets you make mistakes silently. TypeScript catches them. In an eCommerce app where prices, orders, and user data are involved — catching errors early is critical.

Example: Without TypeScript, you might accidentally pass a string where a number is expected and only find out when a customer gets charged the wrong amount. TypeScript prevents this entirely.

---

### TailwindCSS (Styling)

**What it is:** A CSS framework where you apply styles directly in your HTML/JSX using small utility classes.

```html
<!-- Without Tailwind -->
<div class="card">Hello</div>
<style>.card { padding: 16px; background: white; border-radius: 8px; }</style>

<!-- With Tailwind -->
<div class="p-4 bg-white rounded-lg">Hello</div>
```

**Why not plain CSS?**
- Plain CSS requires switching between HTML and CSS files constantly
- It's easy to create conflicting class names in large projects
- Tailwind keeps all styling in one place and prevents conflicts
- Custom design tokens (our color palette) are defined once and reused everywhere

---

### Prisma (Database ORM)

**What is an ORM?** An ORM (Object-Relational Mapper) lets you talk to your database using your programming language instead of raw SQL.

Without Prisma:
```sql
SELECT * FROM products WHERE skin_type = 'dry' AND price < 500;
```

With Prisma:
```typescript
const products = await prisma.product.findMany({
  where: { skinType: 'dry', price: { lt: 500 } }
});
```

**Why Prisma specifically?**
- Fully typed — TypeScript knows the shape of every database result
- Has a migration system — when you change the database schema, Prisma generates and runs the SQL automatically
- Readable code — anyone can understand what a Prisma query does

---

### Supabase (PostgreSQL database)

**What is PostgreSQL?** It's a powerful, open-source relational database. Think of it as a very sophisticated spreadsheet where your products, orders, and users are stored.

**Why not a local database?**
Running a database on your own computer means:
- The website only works when your computer is on
- You need to manage backups, updates, security

Supabase gives you a free cloud PostgreSQL database — it's always on, backed up automatically, and accessible from anywhere.

**Important:** Supabase uses something called **PgBouncer** (a connection pooler) which we'll explain more in the Problems section.

---

### Upstash Redis (Cart cache)

**What is Redis?** Redis is an extremely fast in-memory data store. Unlike a database (which writes to disk), Redis keeps data in RAM — so reads and writes happen in microseconds.

**Why use Redis for the cart?**
When a user adds a product to cart, we don't want to write to the database every time (too slow). Redis acts as a fast temporary store.

**Why Upstash specifically?**
Standard Redis requires a persistent connection — but Vercel's serverless functions close after each request. Upstash Redis is **HTTP-based**, so it works perfectly with serverless: connect, do your thing, disconnect.

---

### NextAuth.js (Authentication)

**What is authentication?** Authentication is the system that lets users log in — verifying who they are and keeping them logged in across pages.

**Why not build it from scratch?**
Authentication is notoriously hard to get right securely:
- Passwords must be hashed (not stored as plain text)
- Sessions must be managed carefully to prevent hacking
- OAuth (Google login) requires complex token exchange flows

NextAuth.js handles all of this for you. It supports multiple login methods out of the box:
- Email + Password
- Google (one-click login)
- Magic Link (passwordless — just click the link in your email)

---

### Zustand (Cart state management)

**What is state management?** When a user adds a product to cart, that information needs to be available everywhere on the site — in the header badge, on the cart page, at checkout. "State" is this shared data.

**Why Zustand over Redux?**
Redux is the traditional solution but requires a lot of setup code (actions, reducers, dispatch). Zustand achieves the same result in a fraction of the code:

```typescript
// The entire cart store in ~20 lines
const useCartStore = create(persist((set) => ({
  items: [],
  addItem: (product) => set((state) => ({ items: [...state.items, product] })),
  removeItem: (id) => set((state) => ({ items: state.items.filter(i => i.id !== id) })),
}), { name: 'cart' }))
```

The `persist` plugin automatically saves cart state to `localStorage` — so the cart survives page refreshes.

---

### Framer Motion (Animations)

**What it is:** A React animation library that makes it easy to add smooth, physics-based animations.

**Why not CSS animations?**
CSS animations work for simple things. Framer Motion enables:
- **Staggered animations** — elements appearing one after another with a delay
- **Gesture animations** — hover, tap, drag effects
- **Layout animations** — elements smoothly repositioning when the page changes

The YouGirl homepage hero uses Framer Motion for the floating ingredient pills, rotating rings, and staggered text entrance — effects that would take hundreds of lines in plain CSS.

---

### Resend (Email)

**What it is:** A modern transactional email service. Used to send order confirmation emails.

**Why not Gmail SMTP?**
- Gmail SMTP has low sending limits and reliability issues
- Resend has a simple API (`resend.emails.send(...)`)
- 3,000 free emails/month is more than enough for an early-stage store
- Emails look professional and don't land in spam

---

### Vercel (Hosting)

**What is hosting?** A website needs to run on a computer somewhere on the internet. "Hosting" is renting that computer.

**Why Vercel?**
- Built specifically for Next.js (same company made both)
- Deploys automatically whenever you push code to GitHub
- Free "Hobby" tier with unlimited deploys
- **Serverless functions** — your API routes (orders, auth) run without managing a server
- Global CDN — your site loads fast for users in every country

---

## 5. Project Structure Explained

Here's what the project folder looks like and why:

```
yougirl/
├── prisma/
│   ├── schema.prisma       ← Database table definitions
│   └── seed.ts             ← Script to populate the DB with products
│
├── src/
│   ├── app/                ← Pages (Next.js App Router)
│   │   ├── page.tsx            ← Homepage (/)
│   │   ├── products/           ← Product listing (/products)
│   │   ├── products/[slug]/    ← Individual product (/products/rosehip-serum)
│   │   ├── cart/               ← Cart page (/cart)
│   │   ├── checkout/           ← Checkout form (/checkout)
│   │   ├── checkout/confirmation/ ← Order confirmed (/checkout/confirmation)
│   │   ├── account/            ← User account (/account/orders)
│   │   ├── login/              ← Login/Register (/login)
│   │   ├── quiz/               ← Skin quiz (/quiz)
│   │   └── api/                ← Backend API routes
│   │       ├── auth/           ← NextAuth + register
│   │       ├── orders/         ← Create/fetch orders
│   │       ├── products/       ← Fetch products
│   │       └── quiz/           ← Submit quiz answers
│   │
│   ├── components/         ← Reusable UI pieces
│   │   ├── ui/                 ← Generic: Button, Input, etc.
│   │   ├── home/               ← Homepage sections: Hero, Marquee, etc.
│   │   ├── products/           ← ProductCard, ProductGrid, etc.
│   │   └── providers/          ← AuthProvider (session wrapper)
│   │
│   ├── lib/                ← Utilities and config
│   │   ├── prisma.ts           ← Database client (singleton)
│   │   ├── redis.ts            ← Redis client (singleton)
│   │   ├── auth.ts             ← NextAuth configuration
│   │   └── utils.ts            ← formatPrice(), cn(), etc.
│   │
│   └── stores/             ← Zustand state
│       ├── cartStore.ts        ← Cart state
│       └── quizStore.ts        ← Quiz answers state
│
├── .env                    ← Secret keys (never commit this to GitHub)
├── .env.local              ← Local dev environment variables
├── next.config.ts          ← Next.js configuration
├── tailwind.config.ts      ← Tailwind custom colors/fonts
└── package.json            ← Dependencies list
```

**Why this structure?**
This is the standard Next.js App Router structure. Separating concerns means:
- You always know where to find things
- Team members can work on different parts without conflicts
- Pages, components, and utilities don't get tangled together

---

## 6. Setting Up the Project

### Step 1 — Scaffold the project
```cmd
npx create-next-app@latest yougirl --typescript --tailwind --app --src-dir
```

This single command creates the entire project skeleton with Next.js, TypeScript, TailwindCSS, and the App Router pre-configured.

### Step 2 — Install dependencies
```cmd
npm install prisma @prisma/client @auth/prisma-adapter next-auth
npm install zustand @upstash/redis
npm install react-hook-form @hookform/resolvers zod
npm install framer-motion lucide-react
npm install bcryptjs resend
npm install -D tsx @types/bcryptjs
```

Each package was chosen for the reason explained in Section 4.

### Step 3 — Initialize Prisma
```cmd
npx prisma init
```

This creates the `prisma/` folder and a starter `schema.prisma` file.

### Step 4 — Set environment variables
Create a `.env` file (for Prisma CLI) and a `.env.local` file (for Next.js dev server) with all the service credentials: Supabase database URL, Upstash Redis URL, Google OAuth keys, Resend API key, NextAuth secret.

### Step 5 — Run database migration
```cmd
npx prisma migrate dev --name init
```

This reads `schema.prisma`, generates SQL, and creates all the tables in Supabase.

### Step 6 — Seed the database
```cmd
npx tsx prisma/seed.ts
```

This runs the seed script which inserts all 30 products, 3 categories, and their ingredients/images into the database.

### Step 7 — Start development server
```cmd
npm run dev
```

Open `http://localhost:3000` — the site is running locally.

---

## 7. Database Design

### The Models (Tables)

**User** — Stores account information
- `id`, `name`, `email`, `password` (hashed), `image`
- Links to: orders, accounts (OAuth), sessions

**Product** — Each skincare product
- `name`, `slug`, `price`, `description`, `stock`
- Skin scores: `hydratingScore`, `antiAgingScore`, `brighteningScore`, `acneScore` (0–10 each)
- These scores power the quiz recommendation engine

**Category** — Cleansers, Serums, Moisturizers

**Order** — A placed order
- Customer info copied here: `customerName`, `customerEmail`, `customerPhone`
- Address: `addressLine1`, `addressLine2`, `city`, `state`, `pincode`
- Totals: `subtotal`, `shippingCharge`, `total`
- `orderNumber`: human-readable (e.g. `YG-2024-001`)
- `userId`: links to account (nullable — guest orders have no userId)

**OrderItem** — Each product within an order
- `productName`, `price`, `quantity`, `lineTotal` — all **copied at time of order**
- Links to: Order

### Why copy product data into OrderItem?

This is called **denormalization** and it's critical for order history accuracy.

Imagine this scenario:
1. Customer orders "Rosehip Serum" at ₹599 in January
2. You change the price to ₹699 in March
3. Customer checks their order history in April

If the order just stored a reference to the product, it would now show ₹699 — wrong! The customer paid ₹599.

By copying `productName` and `price` into `OrderItem` at the time of purchase, order history always shows what the customer actually paid, regardless of future price changes.

### Database Connection: Two URLs Explained

```
DATABASE_URL  — pooler connection (port 6543) — for app queries
DIRECT_URL    — direct connection (port 5432)  — for migrations only
```

**What is connection pooling?**
Every time your app queries the database, it opens a "connection" — like a phone call. If 100 users visit at once, that's 100 simultaneous connections. PostgreSQL has a limit (Supabase free tier: 20 connections). If all 100 users connect directly, 80 of them fail.

**PgBouncer** is Supabase's connection pooler. Think of it as a receptionist:
- 100 users call the receptionist
- The receptionist queues requests and makes the actual database calls one at a time
- Only 5-10 real connections are open at any time
- All 100 users get served

The `DATABASE_URL` points to PgBouncer (port 6543). The `DIRECT_URL` bypasses PgBouncer and connects directly — needed for migrations because migrations require persistent connections that pooling doesn't support well.

---

## 8. Authentication System

### The Three Login Methods

**1. Email + Password (Credentials Provider)**
- User registers: password is hashed using `bcryptjs` and stored
- User logs in: password is compared to hash, session created

**What is password hashing?**
Never store passwords as plain text. If your database is ever hacked, the attacker gets all passwords. Hashing converts `"mypassword123"` into `"$2a$12$X9vQ..."` — a one-way transformation that can't be reversed. When the user logs in, you hash what they typed and compare the two hashes.

**2. Google SSO (OAuth)**
- User clicks "Continue with Google"
- Redirected to Google's login page
- Google confirms identity and redirects back to your site with a token
- NextAuth exchanges the token for user info and creates a session

**3. Magic Link Email**
- User enters email, clicks submit
- Resend sends an email with a unique one-time link
- User clicks the link → automatically logged in
- No password needed

### JWT vs Database Sessions

NextAuth supports two session strategies:
- **Database sessions**: session data stored in the DB — requires a DB lookup on every request
- **JWT sessions**: session data encoded in a signed token stored in a cookie — verified cryptographically, no DB lookup needed

We use **JWT** because:
- Vercel's serverless functions are stateless — no persistent memory between requests
- JWT verification is fast and requires no DB round-trip
- Perfect for high-traffic scenarios

### SessionProvider — Why It Must Wrap the Entire App

`useSession()` is the hook that any component uses to check "is the user logged in?". For this hook to work, it needs access to a React **Context** — a mechanism for sharing data across components without passing props manually.

`<SessionProvider>` creates that context. It must wrap the entire application so every component, no matter how deep, can access session data.

In `src/app/layout.tsx`:
```tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AuthProvider>   ← SessionProvider lives inside here
          {children}     ← Every page has access to session
        </AuthProvider>
      </body>
    </html>
  );
}
```

### Order-Account Linking

A user might place an order as a guest (before creating an account), then register with the same email. We want their old order to appear in their account history.

This is solved in two places:

**On registration** (`src/app/api/auth/register/route.ts`):
```typescript
await prisma.order.updateMany({
  where: { customerEmail: email, userId: null },
  data: { userId: user.id },
});
```

**On Google SSO new user creation** (`src/lib/auth.ts`):
```typescript
events: {
  async createUser({ user }) {
    if (user.email) {
      await prisma.order.updateMany({
        where: { customerEmail: user.email, userId: null },
        data: { userId: user.id },
      });
    }
  }
}
```

Any order with a matching email and no `userId` gets retroactively linked to the new account.

---

## 9. Product Catalog

### 30 Products Across 3 Categories

| Category | Products |
|---|---|
| **Cleansers** | Rose Clay Cleanser, Green Tea Foam Wash, Micellar Water, Oil Cleansing Balm, Turmeric Brightening Wash, Neem Purifying Cleanser, Gentle Milk Cleanser, Charcoal Pore Cleanser, Aloe Soothing Gel Wash, Rice Water Brightening Cleanser |
| **Serums** | Rosehip Glow Serum, Vitamin C Brightening Serum, Hyaluronic Hydra Serum, Niacinamide Pore Serum, Retinol Renewal Serum, Bakuchiol Youth Serum, Kojic Acid Dark Spot Serum, Peptide Firming Serum, Tea Tree Blemish Serum, Centella Cica Serum |
| **Moisturizers** | Shea Butter Rich Cream, Ceramide Barrier Lotion, Jojoba Balancing Gel, SPF30 Daytime Protect, Overnight Renewal Butter, Aloe Vera Hydra Gel, Oat Milk Calming Cream, Squalane Glow Drops, Rose Hip Nourishing Oil, Probiotic Balance Moisturizer |

### The Skin Quiz Scoring Algorithm

Each product has 6 numeric scores (0–10) representing how effective it is for different goals:

```
hydratingScore    — how good for dryness
antiAgingScore    — how good for fine lines
brighteningScore  — how good for dullness/dark spots
acneScore         — how good for acne-prone skin
darkSpotScore     — how good for hyperpigmentation
sensitivityScore  — how gentle for sensitive skin
```

When a user completes the quiz, the algorithm scores every product:

```
+20 if skin type matches
+15 per matched concern
+10 per goal where product score >= 7
+12 if sensitive skin + sensitivityScore >= 8
+8 if age 30+ and antiAgingScore >= 6
-50 if product contains allergen user flagged
```

Top 6 highest-scoring products are recommended with reasons.

---

## 10. Cart Architecture

### The Dual System

The cart uses two systems simultaneously — here's why:

**Zustand + localStorage (the UI layer)**
- When user clicks "Add to Cart", Zustand immediately updates the cart badge in the header
- No network request — instant feedback
- Persisted to `localStorage` so the cart survives closing and reopening the browser
- Zustand is a React state library; `persist` is a middleware that syncs state to localStorage automatically

**Upstash Redis (the server layer)**
- Used only at the moment of order creation
- The order API route reads the cart from Redis, then re-fetches all prices from the database
- This prevents price tampering: a malicious user could modify the Zustand cart in their browser's DevTools and set prices to ₹1. By re-fetching from the DB, we always charge the real price.

**The Cart Flow:**
```
User adds product
      ↓
Zustand updates (localStorage) ← instant, visible to user
      ↓
User goes to checkout
      ↓
Checkout page reads from Zustand (for display)
      ↓
User submits order
      ↓
API re-fetches prices from Supabase (security)
      ↓
Order created in DB with correct prices
      ↓
Cart cleared (Zustand + Redis)
```

---

## 11. Checkout and COD Order Flow

### Why Require Login Before Checkout?

The decision was made that users **must have an account** to place an order. Reasons:
- Order history requires an account — without login, users can't track their orders
- Reduces fake/prank orders
- Builds a customer database for marketing

When an unauthenticated user tries to visit `/checkout`, they're redirected to `/login?callbackUrl=/checkout`. After login, they're sent straight back to checkout.

### Form Validation with Zod

Before an order is created, every field is validated:
- Name: minimum 2 characters
- Email: valid email format
- Phone: valid Indian mobile number (10 digits, starts with 6-9)
- Pincode: exactly 6 digits
- Address: required
- State: must be one of India's states/UTs

Zod is a TypeScript-first schema validation library. The same schema validates on both client (instant feedback) and server (security).

### The Order Creation Process (API Route)

When the user clicks "Place Order", this happens on the server:

```
1. Validate all form data with Zod
2. Check user is authenticated (session check)
3. Read cart items from Zustand data sent in request
4. Re-fetch every product's price from the database (security)
5. Calculate: subtotal, shippingCharge (₹0 if subtotal >= ₹499, else ₹49), total
6. Generate orderNumber: "YG-2024-001" (year + auto-incrementing sequence)
7. Prisma transaction:
   a. Create Order record
   b. Create OrderItem records (with price snapshot)
   c. Decrement stock count for each product
   (If anything fails, the entire transaction rolls back — no partial orders)
8. Send confirmation email via Resend
9. Return { orderId, orderNumber, total }
10. Client clears cart and redirects to /checkout/confirmation
```

### What Is a Prisma Transaction?

A transaction is a group of database operations that either **all succeed** or **all fail together**. 

Imagine the order creation fails halfway through — you created the Order but crashed before creating the OrderItems. The database would have a broken, empty order. 

With a transaction, if anything fails, all changes are rolled back as if nothing happened. The database stays consistent.

---

## 12. UI Design System

### Color Palette

Every color was given a semantic name — used throughout the codebase:

| Name | Hex | Usage |
|---|---|---|
| `blush` | `#F2D4CC` | Backgrounds, cards, soft accents |
| `sage` | `#C8D8C0` | Secondary accents, success states |
| `cream` | `#FAF7F2` | Page background |
| `sand` | `#E8DDD0` | Card surfaces, borders, dividers |
| `taupe` | `#8C7B6E` | Muted text, secondary info |
| `plum` | `#4A2942` | Primary CTAs, buttons, links, headings |
| `charcoal` | `#1A1A1A` | Main body text |

**Why these colors?**
Organic skincare brands use earthy, warm tones to communicate naturalness and trust. The deep plum adds a premium, feminine feel. The combination targets a Gen-Z audience who associates these tones with "clean beauty".

### Typography

- **Playfair Display** (serif, from Google Fonts) — Used for headings and brand name. Serif fonts feel premium and editorial — like a luxury beauty magazine.
- **DM Sans** (sans-serif) — Used for body text. Clean, modern, highly legible on screens.

### Design Tokens in Tailwind

Rather than writing `#4A2942` everywhere, we define it once in `tailwind.config.ts`:

```typescript
theme: {
  extend: {
    colors: {
      plum: "#4A2942",
      blush: "#F2D4CC",
      // ...
    }
  }
}
```

Now we write `text-plum` or `bg-blush` instead of hex codes. Changing the brand color later requires updating one line.

---

## 13. Animated Hero Section

The homepage hero is the first thing users see. It needed to communicate three things instantly:
1. This is a premium brand
2. It's AI-powered / modern
3. The ingredients are natural/organic

### How the Animation Works

**Staggered entrance** — The heading, subtext, and buttons appear one after another with a 120ms delay between each:

```typescript
const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 }  // 120ms between children
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },           // start invisible, 24px below
  visible: { opacity: 1, y: 0,             // animate to visible, original position
    transition: { duration: 0.6, ease: "easeOut" }
  }
};
```

**What is `staggerChildren`?** Without it, all elements animate at the same time. `staggerChildren: 0.12` means: animate the first child, wait 120ms, animate the second child, wait 120ms, etc. Creates a cascade effect.

**Floating ingredient pills** — 8 ingredient labels (Rose Water, Vitamin C, etc.) float around the right side of the screen using:

```typescript
animate={{ y: [0, -10, 0] }}   // move up 10px and back
transition={{ duration: 4, repeat: Infinity }}
```

Each pill has a different `delay` so they don't all move in sync — feels more organic.

**Rotating rings** — Two dashed rings rotate around the central "AI Skin Analysis" orb:
- Outer ring: slow clockwise (30 second rotation)
- Inner ring: faster counter-clockwise (18 seconds)

The two directions of rotation give it depth and a scientific/tech feel, reinforcing the "AI-powered" messaging.

---

## 14. Deployment to Vercel

### Step 1 — Push code to GitHub

```cmd
git init
git add .
git commit -m "Complete YouGirl eCommerce — full production build"
git branch -M main
git remote add origin https://YOUR_TOKEN@github.com/yugalagrawal/yougirl.git
git push -u origin main
```

**Important:** The branch must be named `main`. Vercel defaults to watching the `main` branch.

### Step 2 — Connect to Vercel

1. Go to vercel.com → New Project
2. Import your GitHub repository
3. Add all environment variables (copy from `.env.local`)
4. Click Deploy

### Step 3 — Update environment variables for production

After the first deploy, update these two variables in Vercel dashboard:

```
NEXTAUTH_URL       → https://yougirl.vercel.app
NEXT_PUBLIC_APP_URL → https://yougirl.vercel.app
```

**Why?** These tell NextAuth where the site lives. If they still point to `localhost:3000`, login redirects and OAuth callbacks will fail — they'll try to redirect users to your laptop instead of the live site.

### Step 4 — Set Framework Preset to Next.js

In Vercel → Settings → General → Build & Development Settings:
- Change Framework Preset from "Other" to **Next.js**

**Why does this matter?** Next.js uses a special routing system called the App Router. When Vercel knows the project is Next.js, it configures routing correctly. When set to "Other", Vercel doesn't know how to handle Next.js routes — every URL returns 404.

### Step 5 — Configure Google OAuth for production

In Google Cloud Console → APIs & Services → Credentials → your OAuth Client:

Add to **Authorized JavaScript Origins**:
```
https://yougirl.vercel.app
```

Add to **Authorized Redirect URIs**:
```
https://yougirl.vercel.app/api/auth/callback/google
```

**Why?** Google's OAuth security requires you to explicitly whitelist every domain that can use your OAuth credentials. Without this, Google blocks the login with `redirect_uri_mismatch`.

### Step 6 — Redeploy

After updating env vars, redeploy to pick up the changes. The site is now live.

---

## 15. Problems Encountered & How They Were Fixed

This section documents every real problem that occurred during the build, in the order they happened.

---

### Problem 1: `DIRECT_URL not found` — Prisma won't run migrations

**What happened:**
Running `npx prisma migrate dev` gave an error that `DIRECT_URL` was not found or the database couldn't be reached.

**Why it happened:**
Next.js uses `.env.local` for environment variables — it's the standard file Next.js apps use. We had both `DATABASE_URL` and `DIRECT_URL` in `.env.local`.

However, **Prisma CLI reads from `.env`**, not `.env.local`. This is a separate convention — Prisma doesn't use Next.js's environment loading system. The CLI was looking in `.env` and finding nothing.

**Fix:**
Create a separate `.env` file (in addition to `.env.local`) containing just the two database URLs:

```
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
```

`.env.local` remains unchanged for local development. `.env` is only for Prisma CLI tools.

---

### Problem 2: Seed script crashes with ESM circular dependency

**What happened:**
Running the seed script with `node --import tsx/esm prisma/seed.ts` caused a Node.js crash about a circular module dependency.

**Why it happened:**
`tsx/esm` is a tool that lets Node.js run TypeScript files. In newer versions of Node.js (v20+), the way ES modules are loaded changed. The `tsx/esm` loader was triggering a circular import cycle in the module resolution.

**Fix:**
Instead of using the `--import tsx/esm` flag, run the seed with `npx tsx` directly:

```cmd
npx tsx prisma/seed.ts
```

`npx tsx` uses a different execution path that doesn't trigger the circular dependency.

Additionally, the seed file needed to manually read environment variables from `.env` at the top, since `npx tsx` doesn't automatically load `.env` files:

```typescript
import { readFileSync } from "fs";
const env = readFileSync(".env", "utf-8");
// parse and set process.env variables manually
```

---

### Problem 3: `42P05 — prepared statement already exists`

**What happened:**
After successfully seeding and running the app, database queries occasionally threw this PostgreSQL error:

```
PrismaClientUnknownRequestError: ERROR: prepared statement "s0" already exists
```

**Why it happened:**
By default, Prisma uses **prepared statements** — a database optimization where the query structure is pre-compiled and cached. For example:

```
First run: "Prepare this SELECT query structure as s0"
Next runs:  "Execute s0 with these parameters" (faster)
```

However, **PgBouncer in transaction mode** (which Supabase uses by default on port 6543) doesn't support this. In transaction mode, each query may go to a different database connection. Connection A prepared `s0`, but when the next query runs, it goes to Connection B which doesn't know about `s0`. Error.

**Fix:**
Add `?pgbouncer=true` to the `DATABASE_URL`:

```
DATABASE_URL="postgresql://...@pooler.supabase.com:6543/postgres?pgbouncer=true"
```

This flag tells Prisma to **disable prepared statements** and send complete queries every time. Slightly less efficient, but works correctly with PgBouncer.

---

### Problem 4: Port 5432 blocked by corporate firewall

**What happened:**
The `DIRECT_URL` (for migrations) pointed to `db.xxx.supabase.co:5432` — the direct PostgreSQL connection. Migrations failed with a connection timeout.

**Why it happened:**
The development machine was on a corporate network (media.net office). Corporate firewalls often block non-standard outbound ports for security. Port 5432 (PostgreSQL's standard port) was blocked.

**Fix:**
Supabase's connection pooler also operates on port 5432 in "session mode" (different from transaction mode on port 6543). Session mode supports persistent connections needed for migrations.

Changed `DIRECT_URL` to point to the pooler on port 5432:

```
DIRECT_URL="postgresql://...@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
```

Port 5432 on the pooler was accessible because the pooler's hostname resolved differently through the corporate firewall.

---

### Problem 5: `useSession` must be wrapped in SessionProvider

**What happened:**
The app crashed with:

```
Error: [next-auth]: `useSession` must be wrapped in a <SessionProvider />
```

**Why it happened:**
The `Header` component used the `useSession()` hook to show "Login" or the user's name. But `useSession()` requires the `<SessionProvider>` context to be set up above it in the component tree.

At this point, there was no `SessionProvider` anywhere in the app — the `Header` was calling a hook that had no context to read from.

**Fix:**
Create a client component wrapper called `AuthProvider`:

```tsx
// src/components/providers/AuthProvider.tsx
"use client";
import { SessionProvider } from "next-auth/react";

export function AuthProvider({ children }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

Then wrap the entire app in `layout.tsx`:

```tsx
<AuthProvider>
  {children}
</AuthProvider>
```

**Why a separate component?** `layout.tsx` is a server component in Next.js — it can't directly use `SessionProvider` which is a client-side React component. The wrapper component is marked `"use client"`, bridging the gap.

---

### Problem 6: PowerShell execution policy blocks npm commands

**What happened:**
Running `npm run dev` in Windows PowerShell gave:

```
File cannot be loaded because running scripts is disabled on this system.
```

**Why it happened:**
Windows PowerShell has a security feature called Execution Policy that blocks running scripts by default. npm uses `.ps1` scripts internally, which were being blocked.

**Fix:**
Switch from PowerShell to **Command Prompt (cmd)**. cmd doesn't have this restriction. All subsequent commands were run in cmd.

---

### Problem 7: Git push token dialog closes silently

**What happened:**
Running `git push origin main` opened a Windows credential dialog for a GitHub password. After pasting the Personal Access Token (PAT) and pressing Enter, the dialog closed but the push failed silently.

**Why it happened:**
The Windows Git Credential Manager can sometimes fail to properly store and forward tokens when they're pasted in certain ways. The token was either not saved or not forwarded correctly to GitHub's authentication system.

**Fix:**
Embed the token directly in the remote URL — GitHub accepts `https://USERNAME:TOKEN@github.com/...` format:

```cmd
git remote set-url origin https://yugalagrawal:ghp_YOUR_TOKEN@github.com/yugalagrawal/yougirl.git
git push origin main
```

This bypasses the credential dialog entirely. The token is in the URL so Git doesn't need to prompt for credentials.

---

### Problem 8: Vercel 404 after connecting GitHub repo

**What happened:**
After connecting the GitHub repository to Vercel and deploying, visiting the Vercel URL showed `404: NOT_FOUND`.

**Why it happened:**
The code was committed and pushed to the `master` branch (Git's old default). When creating a new Vercel project, Vercel automatically watches the `main` branch for deployments. The `master` branch existed on GitHub but `main` did not — Vercel was watching an empty branch.

**Fix:**
Create a `main` branch and push to it:

```cmd
git checkout -b main
git push origin main --force
```

Now Vercel detects new commits on `main` and deploys correctly.

---

### Problem 9: Vercel deployment blocked — email mismatch

**What happened:**
Vercel showed a red "Blocked" status on the deployment with an error about the commit author's email not being verified on the GitHub account.

The commit was made with `yugal.a@internal.media.net` (the work machine's default git configuration) but the GitHub account uses `yugalagrawal11@gmail.com`.

**Why it happened:**
Vercel's security policy requires that deployments come from commits authored by verified members of the GitHub account/org. The work email (`@media.net`) is not associated with the GitHub account (`yugalagrawal11@gmail.com`), so Vercel rejected the deployment.

Git's global config on the work machine was set by the IT department to use the corporate email. Every commit was being signed with that email.

**Fix:**
Three steps:

1. Update global git config to use the personal email:
```cmd
git config --global user.email "yugalagrawal11@gmail.com"
git config --global user.name "yugalagrawal"
```

2. Rewrite the last commit with the new author:
```cmd
git commit --amend --reset-author --no-edit
```

3. Force push (replacing the old commit on GitHub):
```cmd
git push origin main --force
```

Vercel detected the new commit, saw the correct email, and deployed successfully.

---

### Problem 10: TypeScript build error — Framer Motion `ease` type

**What happened:**
The Vercel build failed with:

```
Type error: Type 'string' is not assignable to type 'Easing | Easing[] | undefined'.
```

In `HeroSection.tsx`, the animation variants were defined as plain objects:

```typescript
const itemVariants = {
  visible: { transition: { ease: "easeOut" } }
};
```

**Why it happened:**
Framer Motion's `Variants` type has a strict definition for the `ease` property — it expects a specific union type `Easing`, not just any `string`. When the object is untyped, TypeScript infers `ease` as `string` (broad). Framer Motion's type says "this must be one of these specific values" (narrow).

This worked fine locally in development mode (TypeScript errors are only warnings in dev), but Vercel runs `next build` which **errors on any TypeScript type violation**.

**Fix:**
Import and explicitly apply the `Variants` type:

```typescript
import { motion, type Variants } from "framer-motion";

const itemVariants: Variants = {  // ← explicit type
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};
```

With the explicit `Variants` type, TypeScript now knows `"easeOut"` is valid within that context and the error disappears.

---

### Problem 11: Vercel Framework Preset set to "Other" — every URL returns 404

**What happened:**
Even after a successful build (green checkmark, "Ready" status), visiting the live URL showed `404: NOT_FOUND` for every page including the homepage.

**Why it happened:**
When the Vercel project was first created, it failed to auto-detect the framework. It was set to **"Other"** instead of **"Next.js"**.

This matters because Next.js has a special routing system:
- Pages are `.tsx` files inside the `/app` folder
- Dynamic routes like `/products/[slug]` need special handling
- API routes at `/api/...` need to run as serverless functions

When the preset is "Other", Vercel uses generic static file serving — it looks for actual HTML files at each URL. Since Next.js outputs compiled JavaScript bundles (not raw HTML), Vercel can't find anything to serve and returns 404.

**Fix:**
Vercel → yougirl project → Settings → General → Build & Development Settings → change Framework Preset from **"Other"** to **"Next.js"** → Save → Redeploy.

With the correct preset, Vercel knows how to serve a Next.js app and routes work correctly.

---

### Problem 12: Google OAuth — `redirect_uri_mismatch`

**What happened:**
Clicking "Continue with Google" on the login page showed a Google error:

```
Access blocked: This app's request is invalid
Error 400: redirect_uri_mismatch
```

**Why it happened:**
Google's OAuth security works like this:
1. Your app sends the user to Google with a "here's where to send them back" URL (the redirect URI)
2. Google checks if that URL is on your whitelist in Google Cloud Console
3. If not whitelisted → blocked

The live site at `https://yougirl.vercel.app` was sending Google a callback URL of `https://yougirl.vercel.app/api/auth/callback/google`. But Google's whitelist only had `http://localhost:3000/api/auth/callback/google` (added during local development).

Additionally, the **Authorized JavaScript Origins** was empty — this is needed for the initial OAuth request from the browser.

**Fix:**
In Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client:

Add to **Authorized JavaScript Origins**:
```
https://yougirl.vercel.app
```

Add to **Authorized redirect URIs** (keep existing localhost entry, add new):
```
https://yougirl.vercel.app/api/auth/callback/google
```

Google takes a few minutes to propagate these changes. After that, Google OAuth works on the live site.

---

## Summary

Building YouGirl from scratch using Claude Code demonstrated that a complete, production-ready eCommerce website can be built and deployed for ₹0/month. The key takeaways:

**On architecture:**
- Use proven frameworks (Next.js, Prisma, NextAuth) rather than reinventing the wheel
- Design for security: re-fetch prices server-side, hash passwords, use transactions
- Dual cart system (Zustand + Redis) gives the best of both worlds: instant UI + secure ordering

**On deployment:**
- Environment variable management is critical — different files for different tools (`.env` vs `.env.local`)
- Vercel framework detection must be set correctly for Next.js routing to work
- OAuth providers require explicit domain whitelisting — update whenever you get a new domain

**On debugging:**
- Most "weird" errors have a specific root cause — connection pooling, execution policies, git config, type strictness
- TypeScript's strictness during production builds catches bugs that development mode misses
- Read error messages carefully — they usually tell you exactly what's wrong

**The result:**
A live skincare eCommerce site at **https://yougirl.vercel.app** with a full product catalog, AI skin quiz, COD checkout, user accounts with Google SSO, and order history — built in days, costs nothing to run.
