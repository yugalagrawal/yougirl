// Branded product illustration (bottle / tube / jar) drawn in SVG, tinted per product.
const PALETTES = [
  ["#F6DCD3", "#E9B8AA", "#8A4B5C"],
  ["#E3EBDC", "#BFD0B3", "#4E6B47"],
  ["#F3E6CF", "#E2C99A", "#8A6A2F"],
  ["#EADDEB", "#CFB6D3", "#5E3A66"],
  ["#DDE9EE", "#B4CFDB", "#3F6578"],
  ["#F4E2DA", "#E6BFA9", "#9A5B3E"],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function ProductArt({
  name,
  category,
  className = "",
}: {
  name: string;
  category: string;
  className?: string;
}) {
  const [bg, tint, ink] = PALETTES[hash(name) % PALETTES.length];
  const label = name.split(" ").slice(0, 2).join(" ");

  let shape: React.ReactNode;
  if (category === "serums") {
    // Dropper bottle
    shape = (
      <g>
        <rect x="108" y="150" width="84" height="150" rx="16" fill="#fff" fillOpacity=".85" />
        <rect x="108" y="215" width="84" height="85" rx="16" fill={tint} />
        <rect x="136" y="108" width="28" height="44" rx="6" fill={ink} />
        <ellipse cx="150" cy="96" rx="22" ry="30" fill={ink} fillOpacity=".85" />
        <rect x="122" y="168" width="56" height="30" rx="4" fill="#fff" fillOpacity=".9" />
        <text x="150" y="187" textAnchor="middle" fontSize="9" fontFamily="Georgia,serif" fill={ink}>YouGirl</text>
      </g>
    );
  } else if (category === "moisturizers") {
    // Jar
    shape = (
      <g>
        <rect x="88" y="146" width="124" height="38" rx="10" fill={ink} />
        <rect x="94" y="180" width="112" height="106" rx="22" fill="#fff" fillOpacity=".9" />
        <rect x="94" y="226" width="112" height="60" rx="22" fill={tint} />
        <rect x="116" y="196" width="68" height="24" rx="4" fill="#fff" />
        <text x="150" y="212" textAnchor="middle" fontSize="9" fontFamily="Georgia,serif" fill={ink}>YouGirl</text>
      </g>
    );
  } else {
    // Cleanser tube / pump bottle
    shape = (
      <g>
        <rect x="112" y="132" width="76" height="170" rx="20" fill="#fff" fillOpacity=".9" />
        <rect x="112" y="220" width="76" height="82" rx="20" fill={tint} />
        <rect x="134" y="96" width="32" height="40" rx="6" fill={ink} />
        <rect x="146" y="82" width="42" height="14" rx="7" fill={ink} />
        <rect x="124" y="152" width="52" height="42" rx="4" fill="#fff" />
        <text x="150" y="170" textAnchor="middle" fontSize="9" fontFamily="Georgia,serif" fill={ink}>YouGirl</text>
        <text x="150" y="184" textAnchor="middle" fontSize="6" fontFamily="sans-serif" fill={ink} fillOpacity=".7">ORGANIC</text>
      </g>
    );
  }

  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="300" fill={bg} />
      <circle cx="238" cy="62" r="70" fill={tint} fillOpacity=".35" />
      <circle cx="46" cy="262" r="56" fill="#fff" fillOpacity=".4" />
      <ellipse cx="150" cy="306" rx="70" ry="9" fill={ink} fillOpacity=".12" />
      {shape}
    </svg>
  );
}
