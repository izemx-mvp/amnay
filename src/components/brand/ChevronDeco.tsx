import { cn } from "@/lib/utils";

type ChevronDecoProps = {
  /** "up" = the logo's top chevron (^), "down" = the bottom one (v), "pair" = both. */
  shape?: "up" | "down" | "pair";
  className?: string;
};

/**
 * Brand decoration: the chevron of the Amnay pictogram, tone on tone
 * (text-deco follows the section scope: gris bleuté, brume or dark).
 * Place it at the edges of a section, away from text. Always decorative.
 */
export function ChevronDeco({ shape = "pair", className }: ChevronDecoProps) {
  // right-angled, round-capped chevrons, as in the v2 pictogram
  const up = "M40 108 L120 28 L200 108";
  const down = "M40 132 L120 212 L200 132";
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={shape === "up" ? "0 0 240 128" : shape === "down" ? "0 112 240 128" : "0 0 240 240"}
      className={cn("pointer-events-none text-deco select-none", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={44}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shape !== "down" && <path d={up} />}
      {shape !== "up" && <path d={down} />}
    </svg>
  );
}
