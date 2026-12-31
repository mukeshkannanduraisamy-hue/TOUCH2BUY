import React from "react";

export type Touch2BuyLogoProps = {
  /** Layout variant */
  variant?: "primary" | "stacked" | "icon";
  /** Surface theme: 'light' sits on white/ivory, 'dark' on dark velvet, 'mono-ink' / 'mono-white' for print/embossing */
  theme?: "light" | "dark" | "mono-ink" | "mono-white";
  /** Include descriptor line ('FASHION · INDIA' or 'HANDLOOM & CONTEMPORARY') */
  showTagline?: boolean;
  /** Optional rounded square badge background for standalone icon variant */
  badge?: "none" | "emerald" | "dark" | "light";
  /** CSS class passed to the root SVG */
  className?: string;
  /** Explicit pixel/CSS height (aspect ratio preserved automatically) */
  height?: number | string;
};

const PALETTES = {
  light: { emblem: "#0F5B4A", text: "#1A1A1A", accent: "#9E824D", muted: "#5E5D59" },
  dark: { emblem: "#F7F5F1", text: "#FFFFFF", accent: "#C2A66E", muted: "#A7B2AE" },
  "mono-ink": { emblem: "#1A1A1A", text: "#1A1A1A", accent: "#1A1A1A", muted: "#1A1A1A" },
  "mono-white": { emblem: "#FFFFFF", text: "#FFFFFF", accent: "#FFFFFF", muted: "#FFFFFF" },
} as const;

const BADGES = {
  none: null,
  emerald: "#0F5B4A",
  dark: "#0C1412",
  light: "#F7F5F1",
} as const;

function EmblemPaths({ emblem, accent }: { emblem: string; accent: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M 16 49 A 40 40 0 0 1 51 14" stroke={accent} strokeWidth={2} opacity={0.86} />
      <circle cx={29} cy={27} r={4} fill={accent} stroke="none" />
      <path
        d="M 45 48 C 48 37, 57 32, 66 34 C 74 36, 77 44, 75 52 C 72 62, 60 72, 46 82"
        stroke={accent}
        strokeWidth={1.35}
        opacity={0.36}
      />
      <path
        d="M 35 48 C 37 29, 52 21, 69 23 C 85 25, 92 37, 89 52 C 86 67, 67 77, 34 95 L 87 95 C 91.5 95, 95 92, 96 87"
        stroke={emblem}
        strokeWidth={7.6}
      />
    </g>
  );
}

/**
 * Reusable pure-SVG brand mark and lockup for TOUCH2BUY.
 * Uses the app's existing --font-heading (Marcellus) and --font-body (Figtree) CSS variables.
 */
export function Touch2BuyLogo({
  variant = "primary",
  theme = "light",
  showTagline = false,
  badge = "none",
  className,
  height = variant === "stacked" ? 96 : variant === "icon" ? 40 : 44,
}: Touch2BuyLogoProps) {
  const c = PALETTES[theme];
  const bg = BADGES[badge];
  const iconEmblem = badge === "emerald" || badge === "dark" ? "#F7F5F1" : c.emblem;
  const iconAccent = badge === "emerald" || badge === "dark" ? "#C2A66E" : c.accent;

  if (variant === "icon") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 120 120"
        style={{ height, width: "auto", display: "block" }}
        className={className}
        role="img"
        aria-label="TOUCH2BUY"
      >
        {bg && <rect width={120} height={120} rx={22} fill={bg} />}
        <EmblemPaths emblem={iconEmblem} accent={iconAccent} />
      </svg>
    );
  }

  if (variant === "stacked") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 400 240"
        style={{ height, width: "auto", display: "block" }}
        className={className}
        role="img"
        aria-label="TOUCH2BUY"
      >
        <g transform="translate(140, 18)">
          <EmblemPaths emblem={c.emblem} accent={c.accent} />
        </g>
        <text
          x={200}
          y={176}
          textAnchor="middle"
          fill={c.text}
          fontSize={36}
          style={{ fontFamily: "var(--font-heading, 'Marcellus', Georgia, serif)", letterSpacing: "0.2em" }}
        >
          TOUCH
          <tspan fill={c.accent} fontSize={40} dx={3} dy={1}>
            2
          </tspan>
          <tspan dx={3} dy={-1}>
            BUY
          </tspan>
        </text>
        {showTagline && (
          <>
            <line x1={162} y1={194} x2={238} y2={194} stroke={c.accent} strokeWidth={0.9} opacity={0.55} />
            <text
              x={200}
              y={214}
              textAnchor="middle"
              fill={c.muted}
              fontSize={9.5}
              fontWeight={500}
              opacity={0.78}
              style={{ fontFamily: "var(--font-body, 'Figtree', system-ui, sans-serif)", letterSpacing: "0.34em" }}
            >
              HANDLOOM &amp; CONTEMPORARY
            </text>
          </>
        )}
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 500 128"
      style={{ height, width: "auto", display: "block" }}
      className={className}
      role="img"
      aria-label="TOUCH2BUY"
    >
      <g transform="translate(22, 13) scale(0.85)">
        <EmblemPaths emblem={c.emblem} accent={c.accent} />
      </g>
      <line x1={124} y1={30} x2={124} y2={98} stroke={c.accent} strokeWidth={1} opacity={0.48} />
      <text
        x={140}
        y={showTagline ? 72 : 77}
        fill={c.text}
        fontSize={38}
        style={{ fontFamily: "var(--font-heading, 'Marcellus', Georgia, serif)", letterSpacing: "0.2em" }}
      >
        TOUCH
        <tspan fill={c.accent} fontSize={42} dx={2} dy={1}>
          2
        </tspan>
        <tspan dx={2} dy={-1}>
          BUY
        </tspan>
      </text>
      {showTagline && (
        <text
          x={142}
          y={99}
          fill={c.muted}
          fontSize={9.8}
          fontWeight={500}
          opacity={0.78}
          style={{ fontFamily: "var(--font-body, 'Figtree', system-ui, sans-serif)", letterSpacing: "0.34em" }}
        >
          FASHION &middot; INDIA
        </text>
      )}
    </svg>
  );
}
