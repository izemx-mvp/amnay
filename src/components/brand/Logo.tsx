import type { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Theme = "dark" | "light";

/** Static brand files served from public/brand (charter v2.0, bleu franc & marine), with their
 *  intrinsic sizes so every <img> reserves its box before load (no layout shift). */
export const BRAND = {
  horizontalLight: { src: "/brand/amnay-full-logo-horizontal-light.png", width: 1877, height: 400 },
  horizontalDark: { src: "/brand/amnay-full-logo-horizontal-dark.png", width: 1877, height: 400 },
  pictogramLight: { src: "/brand/amnay-pictogram-light.png", width: 512, height: 512 },
  pictogramDark: { src: "/brand/amnay-pictogram-dark.png", width: 512, height: 512 },
} as const;

/*
 * Clear space = diameter of the logo's dot (charter p.03), ~17% of the logo
 * height in both files (the files are cropped tight to the artwork; the
 * pictogram is centred on a square canvas). Applied as padding in `em`, with
 * font-size set to the logo height.
 */
const CLEAR_SPACE = {
  horizontal: "p-[0.17em]",
  pictogram: "p-[0.17em]",
} as const;

type LogoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> & {
  /** Surface the logo sits on: "light" → bleu franc + marine file, "dark" → white file. */
  theme?: Theme;
  /** Above-the-fold logo (header): load eagerly with high fetch priority. */
  priority?: boolean;
  /** Height of the logo in px (minimum width 120 px is enforced). */
  height?: number;
};

/**
 * Official horizontal logo, used exactly as provided: no shadow, outline,
 * glow, rotation or effect. Minimum width 120 px.
 */
export function Logo({
  theme = "light",
  className,
  alt = "Amnay",
  priority = false,
  height = 36,
  style,
  ...rest
}: LogoProps) {
  const logo = theme === "dark" ? BRAND.horizontalDark : BRAND.horizontalLight;
  const width = Math.max(120, Math.round((height * logo.width) / logo.height));
  return (
    <span
      className={cn("inline-flex shrink-0", CLEAR_SPACE.horizontal, className)}
      style={{ fontSize: height, ...style }}
    >
      <img
        src={logo.src}
        width={width}
        height={Math.round((width * logo.height) / logo.width)}
        alt={alt}
        className="block h-auto max-w-none select-none"
        style={{ width, minWidth: 120 }}
        draggable={false}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        {...rest}
      />
    </span>
  );
}

type PictogramProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> & {
  theme?: Theme;
  /** Size in px (minimum 24 px). */
  size?: number;
  /** Wrap in clear space (default on). Off for decorative uses that manage their own spacing. */
  clearSpace?: boolean;
};

/** Pictogram alone: small or mobile uses. Minimum 24 px. */
export function Pictogram({
  theme = "light",
  className,
  alt = "Amnay",
  size = 32,
  clearSpace = true,
  ...rest
}: PictogramProps) {
  const file = theme === "dark" ? BRAND.pictogramDark : BRAND.pictogramLight;
  const px = Math.max(24, size);
  return (
    <span
      className={cn("inline-flex shrink-0", clearSpace && CLEAR_SPACE.pictogram, className)}
      style={{ fontSize: px }}
    >
      <img
        src={file.src}
        width={px}
        height={px}
        alt={alt}
        className="block select-none"
        style={{ width: px, height: px }}
        draggable={false}
        loading="lazy"
        decoding="async"
        {...rest}
      />
    </span>
  );
}
