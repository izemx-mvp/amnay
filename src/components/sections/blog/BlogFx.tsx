import {
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useFinePointer } from "@/components/fx/hooks";
import { cn } from "@/lib/utils";

/** Tilts its content toward the pointer (desktop), springs back on leave. */
export function Tilt({
  children,
  className,
  max = 8,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 150, damping: 18 });
  const ry = useSpring(0, { stiffness: 150, damping: 18 });
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 1.6);
  };
  return (
    <div className={cn("[perspective:1200px]", className)}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
        style={{ rotateX: rx, rotateY: ry }}
        className="[transform-style:preserve-3d]"
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Verdict stamp that slams down (scale + rotate) when it scrolls into view. */
export function Stamp({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "go" | "nogo";
}) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={cn(
        "inline-flex rotate-[-8deg] items-center rounded-lg border-[3px] px-3 py-1 text-lg font-bold tracking-wider uppercase",
        tone === "go"
          ? "border-success text-success"
          : "border-destructive text-destructive",
      )}
      initial={reduce ? false : { scale: 2.4, opacity: 0, rotate: -24 }}
      whileInView={{ scale: 1, opacity: 1, rotate: -8 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.5 }}
    >
      {children}
    </motion.span>
  );
}

/** A criteria bar that grows to its weight once visible. */
export function GrowBar({
  width,
  delay = 0,
}: {
  width: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/10">
      <motion.div
        className="h-full origin-left rounded-full bg-primary"
        style={{ width }}
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/** Thin bar under the header showing how far the reader is in the article. */
export function ReadingProgress({
  target,
}: {
  target: RefObject<HTMLElement | null>;
}) {
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start start", "end end"],
  });
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-primary"
      style={{ scaleX: x }}
    />
  );
}

/** Blog hero: three tender sheets fanned like a weekly pile; they spread on hover. */
export function SheetPile({
  front,
}: {
  front: { object: string; verdict: string; tag: string };
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const back = [
    { r: -12, x: -46, y: 18 },
    { r: 7, x: 40, y: 10 },
  ];
  return (
    <motion.div
      ref={ref}
      aria-hidden
      className="group relative mx-auto h-[320px] w-full max-w-[380px]"
      initial={reduce ? false : { opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
    >
      {back.map((b, i) => (
        <span
          key={i}
          className="absolute inset-x-10 top-6 bottom-6 rounded-xl border border-border bg-card shadow-elevated transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform:var(--rest)] group-hover:[transform:var(--spread)]"
          style={
            {
              "--rest": `translate(${b.x * 0.5}px, ${b.y}px) rotate(${b.r * 0.6}deg)`,
              "--spread": `translate(${b.x * 1.3}px, ${b.y + 6}px) rotate(${b.r * 1.3}deg)`,
            } as CSSProperties
          }
        >
          <span className="m-5 block space-y-2">
            {[80, 60, 90, 50, 70].map((w, k) => (
              <span
                key={k}
                className="block h-1.5 rounded-full bg-foreground/10"
                style={{ width: `${w}%` }}
              />
            ))}
          </span>
        </span>
      ))}
      <motion.div
        className="absolute inset-x-6 top-2 bottom-8 rounded-xl border border-border bg-card p-6 shadow-elevated"
        animate={reduce ? {} : { y: [0, -8, 0], rotate: [-1, 1, -1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="text-xs tracking-wider text-muted-foreground uppercase">
          {front.tag}
        </p>
        <p className="mt-3 line-clamp-3 font-bold text-foreground">
          {front.object}
        </p>
        <div className="mt-5 space-y-2">
          {[90, 72, 84, 58].map((w, k) => (
            <span
              key={k}
              className="block h-1.5 rounded-full bg-foreground/10"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
        <span className="absolute right-6 bottom-6">
          <Stamp tone="go">{front.verdict}</Stamp>
        </span>
      </motion.div>
    </motion.div>
  );
}
