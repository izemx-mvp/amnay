import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const MAX_DEG = 8;

/**
 * CSS-only 3D tilt (no WebGL): the card follows the pointer (max 8°) with a soft
 * light sweep across it. Touch devices get a slow automatic sway instead.
 * Reduced motion: completely still.
 */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<"off" | "pointer" | "sway">("off");

  useEffect(() => {
    if (reduce) {
      setMode("off");
      return;
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setMode(mq.matches ? "pointer" : "sway");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [reduce]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (mode !== "pointer" || e.pointerType !== "mouse") return;
    const el = card.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = "transform 120ms ease-out";
    el.style.transform = `rotateX(${(-py * 2 * MAX_DEG).toFixed(2)}deg) rotateY(${(px * 2 * MAX_DEG).toFixed(2)}deg)`;
    if (sheen.current) {
      sheen.current.style.opacity = "1";
      sheen.current.style.transform = `translateX(${(px * 140).toFixed(1)}%)`;
    }
  };

  const onLeave = () => {
    const el = card.current;
    if (!el) return;
    el.style.transition = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = "";
    if (sheen.current) sheen.current.style.opacity = "0";
  };

  return (
    <div
      className={cn("relative", className)}
      style={mode === "off" ? undefined : { perspective: 1400 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div
        ref={card}
        className={cn("relative will-change-transform", mode === "sway" && "animate-pass-sway")}
        style={{ transformStyle: "preserve-3d" }}
      >
        {children}
        {mode !== "off" && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
          >
            <span
              ref={sheen}
              className={cn(
                "absolute inset-y-0 -inset-x-1/4 bg-[linear-gradient(105deg,transparent_35%,color-mix(in_srgb,#95bcff_22%,transparent)_50%,transparent_65%)] transition-opacity duration-300",
                mode === "sway" ? "animate-pass-sweep" : "opacity-0",
              )}
            />
          </span>
        )}
      </div>
    </div>
  );
}
