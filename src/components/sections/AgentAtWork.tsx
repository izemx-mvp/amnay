import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDown, Check } from "lucide-react";
import { useFinePointer, useLoop } from "@/components/fx/hooks";
import { LoopVideo } from "@/components/shared/LoopVideo";
import { Reveal } from "@/components/shared/Reveal";
import { fonctionnementImage } from "@/config/images";

type AgentAtWorkProps = {
  line: string;
  sub: string;
  points: readonly string[];
  /** Small cue pointing at the steps below. */
  cue?: string;
};

const RX = 118; // orbit half-width, px
const RY = 42; // orbit half-height, px (flattened ellipse = seen in perspective)
const ORBIT_S = 16; // seconds per turn

/**
 * The "after" to the Problem's "before". No card: a big agent that turns its
 * face toward the cursor, with its three promises orbiting around it in 3D
 * (they pass in front of it, then behind). Mobile: the bot and a plain list.
 */
export function AgentAtWork({ line, sub, points, cue }: AgentAtWorkProps) {
  const stage = useRef<HTMLDivElement>(null);
  const run = useLoop(stage);
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  // orbit angle, advancing only while on screen
  const angle = useMotionValue(0.6);
  useAnimationFrame((_, delta) => {
    if (!run) return;
    angle.set(angle.get() + (delta / 1000) * ((Math.PI * 2) / ORBIT_S));
  });

  // bot tilt toward the pointer
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 80, damping: 16 });
  const sy = useSpring(py, { stiffness: 80, damping: 16 });
  const rotateY = useTransform(sx, (v) => v * 26);
  const rotateX = useTransform(sy, (v) => v * -18);
  useEffect(() => {
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      const el = stage.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      px.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.5))));
      py.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.5))));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, px, py]);

  return (
    <div className="mx-auto mt-16 grid w-full max-w-7xl items-center gap-6 px-4 sm:px-6 lg:mt-24 lg:grid-cols-12 lg:gap-10">
      {/* stage: glow, floor shadow, tilting bot, orbiting promises */}
      <div
        ref={stage}
        className="relative mx-auto aspect-square w-full max-w-[420px] lg:col-span-5 [perspective:1000px]"
      >
        <div
          aria-hidden
          className="absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgba(149,188, 255,0.35),transparent_65%)]"
        />
        <div
          aria-hidden
          className="absolute bottom-[12%] left-1/2 h-6 w-[46%] -translate-x-1/2 rounded-[50%] bg-[#00263e]/20 blur-md"
        />
        <motion.div
          className="bot-clip-on-light absolute inset-[8%] z-50 size-[84%] select-none"
          style={fine ? { rotateX, rotateY } : {}}
          animate={reduce ? {} : { y: [0, -10, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <img
            src={fonctionnementImage.src}
            width={fonctionnementImage.width}
            height={fonctionnementImage.height}
            alt={fonctionnementImage.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full"
          />
          <LoopVideo src={fonctionnementImage.video.src} />
        </motion.div>
        {/* desktop/tablet: the three promises orbit the bot */}
        <ul aria-hidden className="absolute inset-0 hidden sm:block">
          {points.map((p, i) => (
            <OrbitChip key={p} label={p} angle={angle} offset={(i / points.length) * Math.PI * 2} />
          ))}
        </ul>
      </div>

      <Reveal className="lg:col-span-7">
        <p className="h2-display text-balance text-foreground">{line}</p>
        <p className="mt-5 max-w-2xl text-muted-foreground">{sub}</p>
        {/* the same promises, as real text (and the only version on phones) */}
        <ul className="mt-6 grid gap-2 sm:sr-only">
          {points.map((p) => (
            <li key={p} className="type-label flex items-center gap-2 text-foreground">
              <Check className="size-4 text-success" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
        {cue && (
          <p className="type-label mt-8 inline-flex items-center gap-2 tracking-[0.08em] text-accent-ink uppercase">
            {cue}
            <ArrowDown className="size-4 motion-safe:animate-bounce" aria-hidden />
          </p>
        )}
      </Reveal>
    </div>
  );
}

function OrbitChip({
  label,
  angle,
  offset,
}: {
  label: string;
  angle: MotionValue<number>;
  offset: number;
}) {
  const a = useTransform(angle, (v) => v + offset);
  const x = useTransform(a, (v) => Math.cos(v) * RX);
  const y = useTransform(a, (v) => Math.sin(v) * RY + 96);
  const front = useTransform(a, (v) => (Math.sin(v) + 1) / 2); // 1 = closest
  const scale = useTransform(front, (f) => 0.8 + f * 0.28);
  const opacity = useTransform(front, (f) => 0.45 + f * 0.55);
  const zIndex = useTransform(front, (f) => (f > 0.5 ? 60 : 10));
  const blur = useTransform(front, (f) => `blur(${((1 - f) * 1.6).toFixed(2)}px)`);

  return (
    <motion.li
      className="absolute top-1/2 left-1/2"
      style={{ x, y, scale, opacity, zIndex, filter: blur }}
    >
      <span className="type-label flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 whitespace-nowrap text-foreground shadow-elevated">
        <Check className="size-4 text-success" aria-hidden />
        {label}
      </span>
    </motion.li>
  );
}
