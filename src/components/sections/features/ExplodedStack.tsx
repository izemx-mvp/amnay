import { useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useFinePointer, useLoop } from "@/components/fx/hooks";
import { cn } from "@/lib/utils";
import { BriefMockup, MemoEditorMockup, PipelineMockup, ScoringMockup } from "./Mockups";

type Layer = { label: string; node: ReactNode };

/** Bottom to top: the user's day, from the list to the answer. */
const LAYERS: readonly Layer[] = [
  { label: "Pipeline", node: <PipelineMockup /> },
  { label: "Mémoire IA", node: <MemoEditorMockup /> },
  { label: "Veille et scoring", node: <ScoringMockup /> },
  { label: "Daily Brief", node: <BriefMockup /> },
];

const GAP = 130; // px between layers at rest (Z)

/**
 * Features hero: the product "exploded" into four real screens stacked in
 * isometric 3D. The stack breathes; the layers fan out and turn toward the
 * cursor (desktop). Decorative: every screen is described in the page below.
 */
export function ExplodedStack({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 16 });
  const sy = useSpring(py, { stiffness: 50, damping: 16 });
  // how much the layers fan out: more when the cursor comes close
  const spread = useSpring(useMotionValue(1), { stiffness: 60, damping: 14 });

  const rotZ = useTransform(sx, (v) => -36 + v * 10);
  const rotX = useTransform(sy, (v) => 54 - v * 8);

  useEffect(() => {
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
      px.set(Math.max(-1, Math.min(1, nx)));
      py.set(Math.max(-1, Math.min(1, ny)));
      const near = Math.max(0, 1 - Math.hypot(nx, ny));
      spread.set(1 + near * 0.9);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, px, py, spread]);

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("relative mx-auto aspect-square w-full max-w-[600px] [perspective:2200px] lg:-translate-x-10", className)}
    >
      {/* soft floor shadow */}
      <div className="absolute inset-x-[12%] bottom-[8%] h-[18%] rounded-[50%] bg-[#00263e]/15 blur-2xl" />
      <motion.div
        className="absolute top-1/2 left-1/2 h-[380px] w-[560px] -ms-[280px] -mt-[40px] origin-center scale-[0.4] sm:scale-[0.56] lg:scale-[0.54] xl:scale-[0.62]"
        style={{
          transformStyle: "preserve-3d",
          rotateX: reduce ? 54 : rotX,
          rotateZ: reduce ? -36 : rotZ,
        }}
      >
        {LAYERS.map((layer, i) => (
          <StackLayer key={layer.label} index={i} layer={layer} spread={spread} run={run && !reduce} />
        ))}
      </motion.div>
    </div>
  );
}

function StackLayer({
  index,
  layer,
  spread,
  run,
}: {
  index: number;
  layer: Layer;
  spread: MotionValue<number>;
  run: boolean;
}) {
  const z = useTransform(spread, (s) => index * GAP * s);
  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      style={{ z, transformStyle: "preserve-3d" }}
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: run ? [0, -8, 0] : 0 }}
      transition={{
        opacity: { duration: 0.6, delay: 0.25 + index * 0.15 },
        y: run
          ? { duration: 5, repeat: Infinity, ease: "easeInOut", delay: index * 0.4 }
          : { duration: 0.8, delay: 0.25 + index * 0.15 },
      }}
    >
      <div className="rounded-xl shadow-[0_30px_60px_-20px_rgba(0,38, 62,0.45)]">{layer.node}</div>
      {/* label tab on the layer's edge */}
      <span className="type-label absolute -top-3 -left-3 rounded-lg bg-primary px-2.5 py-1 text-primary-foreground shadow-elevated">
        {layer.label}
      </span>
    </motion.div>
  );
}
