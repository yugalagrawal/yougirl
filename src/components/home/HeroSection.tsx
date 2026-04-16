"use client";

import { motion, type Variants } from "framer-motion";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

const ingredientPills = [
  { label: "Rose Water", emoji: "🌹", top: "8%", left: "38%", delay: 0 },
  { label: "Vitamin C", emoji: "🍊", top: "18%", right: "4%", delay: 0.3 },
  { label: "Aloe Vera", emoji: "🌿", top: "38%", right: "-2%", delay: 0.6 },
  { label: "Hyaluronic Acid", emoji: "💧", bottom: "38%", right: "2%", delay: 0.9 },
  { label: "Bakuchiol", emoji: "✨", bottom: "18%", right: "8%", delay: 1.2 },
  { label: "Niacinamide", emoji: "🔬", bottom: "8%", left: "40%", delay: 0.15 },
  { label: "Rosehip Oil", emoji: "🌸", bottom: "22%", left: "0%", delay: 0.45 },
  { label: "Green Tea", emoji: "🍃", top: "32%", left: "-4%", delay: 0.75 },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export function HeroSection() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-cream flex items-center">
      {/* Animated gradient blobs */}
      <motion.div
        className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-blush/50 rounded-full blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.7, 0.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-24 -right-24 w-[420px] h-[420px] bg-sage/40 rounded-full blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blush/20 rounded-full blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* ── LEFT SIDE ──────────────────────────────────────────────────── */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Badge */}
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 text-sm text-plum font-medium mb-6 border border-blush shadow-sm">
                <Sparkles className="w-4 h-4" />
                YouGirl Organic Skincare
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={itemVariants}
              className="font-display text-5xl sm:text-6xl lg:text-7xl text-charcoal leading-[1.1] mb-6"
            >
              Your skin
              <br />
              <em className="not-italic text-plum">deserves</em>
              <br />
              the best.
            </motion.h1>

            {/* Subtext */}
            <motion.p
              variants={itemVariants}
              className="text-taupe text-xl leading-relaxed mb-8 max-w-lg"
            >
              Organic skincare formulated specifically for women&apos;s skin.
              Clean ingredients, science-backed actives, honest results.
            </motion.p>

            {/* Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 mb-12"
            >
              <Button size="lg" asChild>
                <Link href="/products">Shop Now →</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/quiz">Find My Routine</Link>
              </Button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              variants={itemVariants}
              className="flex flex-wrap gap-8"
            >
              {[
                { value: "30+", label: "Products" },
                { value: "100%", label: "Organic" },
                { value: "5★", label: "Rated" },
              ].map(({ value, label }) => (
                <div key={label} className="text-center">
                  <p className="font-display text-2xl text-plum font-bold">{value}</p>
                  <p className="text-taupe text-sm">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* ── RIGHT SIDE (lg+) ────────────────────────────────────────────── */}
          <div className="hidden lg:flex items-center justify-center relative h-[540px]">
            {/* Outer dashed ring — slow clockwise */}
            <motion.div
              className="absolute w-[420px] h-[420px] rounded-full border-2 border-dashed border-blush/60"
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            />

            {/* Inner dashed ring — faster counter-clockwise */}
            <motion.div
              className="absolute w-[300px] h-[300px] rounded-full border-2 border-dashed border-sage/70"
              animate={{ rotate: -360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            />

            {/* Glowing orb background */}
            <motion.div
              className="absolute w-[200px] h-[200px] rounded-full bg-gradient-to-br from-blush/60 via-blush/30 to-sage/40 blur-2xl"
              animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Pulsing core */}
            <motion.div
              className="relative z-10 w-32 h-32 rounded-full bg-white/90 shadow-xl flex flex-col items-center justify-center gap-1"
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="w-8 h-8 text-plum" />
              <p className="font-display text-xs text-plum font-semibold text-center leading-tight">
                AI Skin
                <br />
                Analysis
              </p>
            </motion.div>

            {/* Floating ingredient pills */}
            {ingredientPills.map((pill) => (
              <motion.div
                key={pill.label}
                className="absolute"
                style={{
                  top: pill.top,
                  bottom: pill.bottom,
                  left: pill.left,
                  right: pill.right,
                }}
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: pill.delay,
                }}
              >
                <span className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs font-medium text-charcoal shadow-md border border-blush/50 whitespace-nowrap">
                  <span>{pill.emoji}</span>
                  {pill.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-taupe/60"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="32"
          viewBox="0 0 22 32"
          fill="none"
          className="opacity-60"
        >
          <rect x="1" y="1" width="20" height="30" rx="10" stroke="currentColor" strokeWidth="2" />
          <motion.rect
            x="9.5"
            y="6"
            width="3"
            height="6"
            rx="1.5"
            fill="currentColor"
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
        <span className="text-xs tracking-widest uppercase">Scroll</span>
      </motion.div>
    </section>
  );
}
