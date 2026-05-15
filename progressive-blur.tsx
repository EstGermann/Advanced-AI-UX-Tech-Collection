import * as React from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type BlurPosition = "top" | "bottom" | "both";

export interface ProgressiveBlurProps {
  /** Additional CSS classes for the blur overlay container */
  className?: string;
  /** Height of the blur effect region, e.g. "30%", "120px" */
  height?: string;
  /** Which edge(s) to apply the blur to */
  position?: BlurPosition;
  /**
   * Blur values in px for each progressive layer.
   * Each value gets an equal slice of the blur region.
   * More values = smoother gradient.
   */
  blurLevels?: number[];
  /** Optional content to render inside the blur overlay */
  children?: React.ReactNode;
  /** Style overrides for the outermost wrapper */
  style?: React.CSSProperties;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const DEFAULT_BLUR_LEVELS = [0.5, 1, 2, 4, 8, 16, 32, 64];

/**
 * Build a mask-image that goes from opaque → transparent (or reverse)
 * so each blur layer is only visible in its own slice.
 */
function buildMaskImage(
  direction: "to bottom" | "to top",
  index: number,
  total: number,
): string {
  const sliceSize = 100 / total;
  const start = index * sliceSize;
  const end = (index + 1) * sliceSize;
  return `linear-gradient(${direction}, transparent ${start}%, black ${start}%, black ${end}%, transparent ${end}%)`;
}

// ─── Single-side blur overlay ─────────────────────────────────────────────────

interface BlurOverlayProps {
  edge: "top" | "bottom";
  height: string;
  blurLevels: number[];
}

function BlurOverlay({ edge, height, blurLevels }: BlurOverlayProps) {
  // "bottom" overlay sits at the bottom; blur increases toward the edge.
  // "top" overlay sits at the top; blur increases toward the edge.
  const isBottom = edge === "bottom";

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    height,
    ...(isBottom ? { bottom: 0 } : { top: 0 }),
    pointerEvents: "none",
    zIndex: 10,
  };

  // For bottom: layers go from transparent (top of overlay) → opaque (bottom)
  // For top:    layers go from transparent (bottom of overlay) → opaque (top)
  const maskDirection = isBottom ? "to top" : "to bottom";

  return (
    <div style={baseStyle} aria-hidden="true">
      {blurLevels.map((blur, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
            maskImage: buildMaskImage(maskDirection, i, blurLevels.length),
            WebkitMaskImage: buildMaskImage(maskDirection, i, blurLevels.length),
          }}
        />
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * ProgressiveBlur
 *
 * Wraps scrollable content with a layered backdrop-filter blur overlay
 * that increases in intensity toward the specified edge(s).
 *
 * @example
 * <div style={{ position: "relative", height: 400, overflowY: "auto" }}>
 *   <YourScrollableContent />
 *   <ProgressiveBlur position="bottom" height="30%" />
 * </div>
 */
export function ProgressiveBlur({
  className,
  height = "30%",
  position = "bottom",
  blurLevels = DEFAULT_BLUR_LEVELS,
  children,
  style,
}: ProgressiveBlurProps) {
  const wrapperStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    zIndex: 10,
    ...style,
  };

  return (
    <div className={className} style={wrapperStyle} aria-hidden="true">
      {(position === "top" || position === "both") && (
        <BlurOverlay edge="top" height={height} blurLevels={blurLevels} />
      )}
      {(position === "bottom" || position === "both") && (
        <BlurOverlay edge="bottom" height={height} blurLevels={blurLevels} />
      )}
      {children}
    </div>
  );
}

ProgressiveBlur.displayName = "ProgressiveBlur";
export default ProgressiveBlur;

// ─── Demo (remove in production) ─────────────────────────────────────────────

export function ProgressiveBlurDemo() {
  const items = Array.from({ length: 20 }, (_, i) => i);

  return (
    <div
      style={{
        display: "flex",
        gap: 32,
        padding: "40px 24px",
        fontFamily: "system-ui, sans-serif",
        flexWrap: "wrap",
        justifyContent: "center",
      }}
    >
      {/* Bottom blur */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
        <p style={{ fontSize: 12, color: "#888", margin: 0 }}>position="bottom"</p>
        <div
          style={{
            position: "relative",
            height: 300,
            width: 220,
            overflowY: "auto",
            border: "1px solid #e5e5e5",
            borderRadius: 12,
          }}
        >
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((n) => (
              <div
                key={n}
                style={{
                  height: 36,
                  borderRadius: 8,
                  background: "#f3f3f3",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 12,
                  fontSize: 14,
                  color: "#555",
                }}
              >
                Item {n}
              </div>
            ))}
          </div>
          <ProgressiveBlur position="bottom" height="30%" />
        </div>
      </div>

      {/* Top blur */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
        <p style={{ fontSize: 12, color: "#888", margin: 0 }}>position="top"</p>
        <div
          style={{
            position: "relative",
            height: 300,
            width: 220,
            overflowY: "auto",
            border: "1px solid #e5e5e5",
            borderRadius: 12,
          }}
        >
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((n) => (
              <div
                key={n}
                style={{
                  height: 36,
                  borderRadius: 8,
                  background: "#f3f3f3",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 12,
                  fontSize: 14,
                  color: "#555",
                }}
              >
                Item {n}
              </div>
            ))}
          </div>
          <ProgressiveBlur position="top" height="30%" />
        </div>
      </div>

      {/* Both */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
        <p style={{ fontSize: 12, color: "#888", margin: 0 }}>position="both"</p>
        <div
          style={{
            position: "relative",
            height: 300,
            width: 220,
            overflowY: "auto",
            border: "1px solid #e5e5e5",
            borderRadius: 12,
          }}
        >
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((n) => (
              <div
                key={n}
                style={{
                  height: 36,
                  borderRadius: 8,
                  background: "#f3f3f3",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 12,
                  fontSize: 14,
                  color: "#555",
                }}
              >
                Item {n}
              </div>
            ))}
          </div>
          <ProgressiveBlur position="both" height="25%" />
        </div>
      </div>
    </div>
  );
}
