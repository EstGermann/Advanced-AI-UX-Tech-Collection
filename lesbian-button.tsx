import * as React from "react";

// ─── Lesbian Pride Flag colours ────────────────────────────────────────────
const LESBIAN_COLORS = [
  "#D52D00", // dark red-orange
  "#EF7627", // orange
  "#FF9A56", // light orange
  "#FFFFFF", // white
  "#D162A4", // pink
  "#B55690", // mid pink
  "#A50062", // dark magenta
];

// ─── Injected keyframes (once per document) ────────────────────────────────
const STYLE_ID = "lesbian-btn-keyframes";

function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    @property --lesbian-angle {
      syntax: '<angle>';
      initial-value: 0deg;
      inherits: false;
    }
    @keyframes lesbian-spin {
      to { --lesbian-angle: 360deg; }
    }
    .lesbian-btn-root {
      animation: lesbian-spin 3s linear infinite;
    }
    .lesbian-btn-root::before {
      animation: lesbian-spin 3s linear infinite;
    }
    .lesbian-btn-outline-text {
      animation: lesbian-spin 3s linear infinite;
    }
  `;
  document.head.appendChild(style);
}

// ─── Gradient helpers ───────────────────────────────────────────────────────
const gradient = `conic-gradient(
  from calc(var(--lesbian-angle) - 90deg),
  ${LESBIAN_COLORS.join(", ")},
  ${LESBIAN_COLORS[0]}
)`;

// ─── Sizes ──────────────────────────────────────────────────────────────────
type Size = "sm" | "md" | "lg" | "icon";

const SIZE_STYLES: Record<Size, React.CSSProperties> = {
  sm:   { padding: "8px 18px",  fontSize: 13 },
  md:   { padding: "11px 26px", fontSize: 15 },
  lg:   { padding: "15px 34px", fontSize: 17 },
  icon: { padding: 10,          fontSize: 15, aspectRatio: "1/1" },
};

// ─── Types ───────────────────────────────────────────────────────────────────
export interface LesbianButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline";
  size?: Size;
  children?: React.ReactNode;
}

// ─── Component ───────────────────────────────────────────────────────────────
export const LesbianButton = React.forwardRef<
  HTMLButtonElement,
  LesbianButtonProps
>(({ variant = "default", size = "md", children, style, ...props }, ref) => {
  React.useEffect(() => { injectStyles(); }, []);

  const [hovered, setHovered] = React.useState(false);
  const [active,  setActive]  = React.useState(false);

  const scale = active ? 0.97 : hovered ? 1.04 : 1;

  // ── wrapper (gradient border + glow) ──────────────────────────────────────
  const wrapperStyle: React.CSSProperties = {
    position:      "relative",
    display:       "inline-flex",
    alignItems:    "center",
    justifyContent:"center",
    border:        "none",
    outline:       "none",
    cursor:        "pointer",
    borderRadius:  9999,
    padding:       2,
    background:    gradient,
    transform:     `scale(${scale})`,
    transition:    "transform 0.18s ease",
    ...style,
  };

  // pseudo-glow via box-shadow isn't supported without a real DOM element,
  // so we use an absolutely-positioned sibling div for the blur glow.
  const glowStyle: React.CSSProperties = {
    position:     "absolute",
    inset:        0,
    borderRadius: 9999,
    background:   gradient,
    filter:       "blur(9px)",
    opacity:      0.55,
    zIndex:       -1,
    pointerEvents:"none",
  };

  if (variant === "outline") {
    return (
      <button
        ref={ref}
        className="lesbian-btn-root"
        style={wrapperStyle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setActive(false); }}
        onMouseDown={() => setActive(true)}
        onMouseUp={() => setActive(false)}
        {...props}
      >
        {/* glow */}
        <div className="lesbian-btn-root" style={glowStyle} aria-hidden />

        {/* inner white/dark shell */}
        <span
          style={{
            position:       "relative",
            zIndex:         1,
            borderRadius:   9999,
            display:        "inline-flex",
            alignItems:     "center",
            justifyContent: "center",
            gap:            8,
            background:     "var(--background, #fff)",
            ...SIZE_STYLES[size],
          }}
        >
          {/* gradient text */}
          <span
            className="lesbian-btn-outline-text"
            style={{
              background:            gradient,
              WebkitBackgroundClip:  "text",
              WebkitTextFillColor:   "transparent",
              backgroundClip:        "text",
              fontWeight:            600,
              letterSpacing:         "0.02em",
              fontFamily:            "inherit",
            }}
          >
            {children}
          </span>
        </span>
      </button>
    );
  }

  // ── default variant ────────────────────────────────────────────────────────
  return (
    <button
      ref={ref}
      className="lesbian-btn-root"
      style={wrapperStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setActive(false); }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      {...props}
    >
      {/* glow */}
      <div className="lesbian-btn-root" style={glowStyle} aria-hidden />

      {/* dark inner pill */}
      <span
        style={{
          position:       "relative",
          zIndex:         1,
          borderRadius:   9999,
          display:        "inline-flex",
          alignItems:     "center",
          justifyContent: "center",
          gap:            8,
          background:     "#150810",
          color:          "#fff",
          fontWeight:     600,
          letterSpacing:  "0.02em",
          fontFamily:     "inherit",
          ...SIZE_STYLES[size],
        }}
      >
        {children}
      </span>
    </button>
  );
});

LesbianButton.displayName = "LesbianButton";
export default LesbianButton;

// ─── Demo (remove in production) ─────────────────────────────────────────────
export function LesbianButtonDemo() {
  return (
    <div
      style={{
        display:        "flex",
        flexDirection:  "column",
        alignItems:     "center",
        gap:            32,
        padding:        "60px 24px",
        fontFamily:     "system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        <LesbianButton size="sm">Small</LesbianButton>
        <LesbianButton size="md">Lesbian Button ♀</LesbianButton>
        <LesbianButton size="lg">Large</LesbianButton>
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        <LesbianButton variant="outline" size="sm">Small</LesbianButton>
        <LesbianButton variant="outline" size="md">Lesbian Button ♀</LesbianButton>
        <LesbianButton variant="outline" size="lg">Large</LesbianButton>
      </div>
    </div>
  );
}
