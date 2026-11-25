import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

type FloatingPaperProps = {
  /** Position and size (absolute), e.g. "top-10 left-[8%] w-24". */
  className: string;
  /** Scroll parallax strength: higher = closer to the viewer = moves more. */
  depth?: number;
  /** Resting 3D angles, in degrees. */
  rotate?: { x?: number; y?: number; z?: number };
  /** Out-of-focus look for sheets "far away" or "very close". */
  blur?: number;
  /** Seconds before the idle drift starts (desynchronises the sheets). */
  delay?: number;
  /** Paper tone: ivory sheet, or a warm sheet for dark sections. */
  tone?: "light" | "warm";
};

/**
 * A tender page drifting in 3D (CSS only): a few grey lines, a red highlight
 * line, a soft shadow. Idle wobble on X/Y/Z plus scroll parallax by depth.
 * Decorative only. Still under prefers-reduced-motion.
 */
export function FloatingPaper({
  className,
  depth = 1,
  rotate = {},
  blur = 0,
  delay = 0,
  tone = "light",
}: FloatingPaperProps) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1200], [0, -90 * depth]);
  const { x: rx = 12, y: ry = -18, z: rz = -8 } = rotate;

  return (
    <motion.div
      aria-hidden
      className={cn("pointer-events-none absolute [perspective:900px]", className)}
      style={reduce ? {} : { y }}
    >
      <motion.div
        className={cn(
          "aspect-[3/4] w-full rounded-[3px] p-[10%] shadow-[0_18px_40px_-12px_rgba(9,26, 43,0.45)]",
          tone === "light" ? "bg-[#ffffff]" : "bg-[#e8eef7]",
        )}
        style={{
          filter: blur ? `blur(${blur}px)` : undefined,
          transformStyle: "preserve-3d",
          rotateX: rx,
          rotateY: ry,
          rotateZ: rz,
        }}
        animate={
          reduce
            ? {}
            : {
                rotateX: [rx, rx + 8, rx],
                rotateY: [ry, ry - 10, ry],
                rotateZ: [rz, rz + 4, rz],
                y: [0, -10, 0],
              }
        }
        transition={{ duration: 7 + delay, repeat: Infinity, ease: "easeInOut", delay }}
      >
        <span className="block h-[6%] w-1/2 rounded-full bg-[#00263e]/25" />
        <span className="mt-[10%] block h-[3%] w-full rounded-full bg-[#00263e]/12" />
        <span className="mt-[6%] block h-[3%] w-11/12 rounded-full bg-[#00263e]/12" />
        <span className="mt-[6%] block h-[3%] w-full rounded-full bg-[#2c5697]/45" />
        <span className="mt-[6%] block h-[3%] w-4/5 rounded-full bg-[#00263e]/12" />
        <span className="mt-[6%] block h-[3%] w-full rounded-full bg-[#00263e]/12" />
        <span className="mt-[6%] block h-[3%] w-2/3 rounded-full bg-[#00263e]/12" />
      </motion.div>
    </motion.div>
  );
}
