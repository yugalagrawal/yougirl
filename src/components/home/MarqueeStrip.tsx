"use client";

const items = [
  "🌿 100% Organic",
  "💚 Cruelty Free",
  "🚚 Free Shipping ₹499+",
  "💳 Cash on Delivery",
  "🔬 Dermatologist Tested",
  "✨ Women-First Formula",
  "🌱 No Parabens",
  "💧 Clean Beauty",
];

// Duplicate for seamless loop
const marqueeItems = [...items, ...items];

export function MarqueeStrip() {
  return (
    <div className="bg-plum text-white py-4 overflow-hidden">
      <div className="animate-marquee whitespace-nowrap flex gap-16">
        {marqueeItems.map((item, i) => (
          <span key={i} className="text-sm font-medium shrink-0">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
