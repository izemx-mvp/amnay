import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { botImages } from "@/config/images";
import { cn } from "@/lib/utils";

const FACE =
  "radial-gradient(circle at 35% 30%, #e4edf9 0%, #a9c1e3 38%, #6d8fc4 72%, #3f64a0 100%)";
const EDGE = "#2c4e85";

/* ─────────────────────────── one 3D coin ─────────────────────────── */

/**
 * A real CSS 3D coin: front and back faces plus a stack of edge discs for the
 * thickness, so the rim shows while it turns.
 */
function Coin3D({ front, back, size = 200 }: { front: string; back: string; size?: number }) {
  const reduce = useReducedMotion();
  const depth = 14;
  const face = (label: string, flip: boolean) => (
    <div
      className="absolute inset-0 flex items-center justify-center rounded-full [backface-visibility:hidden]"
      style={{
        background: FACE,
        transform: `${flip ? "rotateY(180deg) " : ""}translateZ(${flip ? depth / 2 : depth / 2}px)`,
        boxShadow: "inset 0 0 0 6px rgba(240,246,255,0.45), inset 0 0 0 9px rgba(30,60,110,0.35)",
      }}
    >
      <span className="text-center leading-none font-bold text-[#0f2f5c] [text-shadow:0_1px_0_rgba(240,246,255,0.7)]">
        <span className="block" style={{ fontSize: size * 0.22 }}>
          {label.split(" ")[0]}
        </span>
        <span className="mt-1 block tracking-wide" style={{ fontSize: size * 0.085 }}>
          {label.split(" ").slice(1).join(" ")}
        </span>
      </span>
    </div>
  );
  return (
    <div className="[perspective:900px]" style={{ width: size, height: size }}>
      <motion.div
        className="relative size-full [transform-style:preserve-3d]"
        animate={reduce ? { rotateY: -20 } : { rotateY: [0, 180, 180, 360, 360] }}
        transition={
          reduce
            ? {}
            : { duration: 7, repeat: Infinity, ease: "easeInOut", times: [0, 0.2, 0.5, 0.7, 1] }
        }
      >
        {/* rim */}
        {Array.from({ length: depth }).map((_, i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-full"
            style={{ background: EDGE, transform: `translateZ(${i - depth / 2}px)` }}
          />
        ))}
        {face(front, false)}
        {face(back, true)}
      </motion.div>
    </div>
  );
}

/* ─────────────────────────── 2D isometric pile ─────────────────────────── */

/** One flat coin seen from above at an angle: a band and an elliptic top. */
function FlatCoin({ w }: { w: number }) {
  return (
    <span className="relative block" style={{ width: w, height: w * 0.42 }}>
      <span
        className="absolute inset-x-0 bottom-0 rounded-[50%]"
        style={{ height: w * 0.36, background: EDGE }}
      />
      <span
        className="absolute inset-x-0 top-0 rounded-[50%]"
        style={{
          height: w * 0.32,
          background: FACE,
          boxShadow: "inset 0 0 0 3px rgba(240,246,255,0.45)",
        }}
      />
    </span>
  );
}

/** A pile of coins that drops in, coin by coin, when it scrolls into view. */
export function CoinPile({
  count,
  width = 72,
  className,
  delay = 0,
}: {
  count: number;
  width?: number;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const step = width * 0.13;
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("relative", className)}
      style={{ width, height: width * 0.42 + step * (count - 1) }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute left-0"
          style={{ bottom: i * step, zIndex: i, x: ((i * 37) % 7) - 3 }}
          initial={reduce ? false : { opacity: 0, y: -60 }}
          animate={inView || reduce ? { opacity: 1, y: 0 } : {}}
          transition={{ type: "spring", stiffness: 420, damping: 22, delay: delay + i * 0.05 }}
        >
          <FlatCoin w={width} />
        </motion.span>
      ))}
    </div>
  );
}

/* ─────────────────────────── hero composition ─────────────────────────── */

/** Pricing hero: the credit coin turning (1 crédit ⇄ 1 MAD HT), piles, and the bot. */
export function CreditCoinScene({
  front,
  back,
  caption,
}: {
  front: string;
  back: string;
  caption: string;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto flex h-[300px] max-w-md items-center justify-center sm:h-[340px]" aria-hidden>
      <div className="absolute bottom-10 h-10 w-56 rounded-[50%] bg-[#00263e]/15 blur-xl" />
      <motion.div
        animate={reduce ? {} : { y: [0, -12, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10"
      >
        <Coin3D front={front} back={back} size={180} />
      </motion.div>
      <CoinPile count={5} width={64} className="absolute bottom-12 left-4 sm:left-6" delay={0.3} />
      <CoinPile count={9} width={64} className="absolute bottom-12 left-20 sm:left-24" delay={0.5} />
      <img
        src={botImages.pouce.src}
        alt=""
        width={botImages.pouce.width}
        height={botImages.pouce.height}
        className="mask-radial-soft absolute right-0 bottom-4 w-32 mix-blend-multiply sm:w-36"
      />
      <p className="type-meta absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-border bg-card px-3 py-1 whitespace-nowrap text-foreground shadow-elevated">
        {caption}
      </p>
    </div>
  );
}
