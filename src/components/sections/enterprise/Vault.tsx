import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Cloud, Cpu, KeyRound, Lock } from "lucide-react";
import { useFinePointer } from "@/components/fx/hooks";
import { cn } from "@/lib/utils";

/* ─────────────────────────── CSS 3D box ─────────────────────────── */

type CuboidProps = {
  /** Footprint on the floor (px) and height (px). */
  w: number;
  d: number;
  h: number;
  /** Position on the floor, from the stage's top-left (px). */
  x: number;
  y: number;
  /** Lift above the floor (px). */
  z?: number;
  top: string;
  sideA: string;
  sideB: string;
  /** Content drawn on the +y face (the one facing the viewer). */
  front?: ReactNode;
  className?: string;
};

/** A box in CSS 3D: top + four sides, inside an isometric (preserve-3d) floor. */
function Cuboid({ w, d, h, x, y, z = 0, top, sideA, sideB, front, className }: CuboidProps) {
  const face = (style: CSSProperties, bg: string, children?: ReactNode) => (
    <div className="absolute" style={{ background: bg, ...style }}>
      {children}
    </div>
  );
  return (
    <div
      className={cn("absolute [transform-style:preserve-3d]", className)}
      style={{ left: x, top: y, width: w, height: d, transform: `translateZ(${z}px)` }}
    >
      {face({ inset: 0, transform: `translateZ(${h}px)` }, top)}
      {/* +y side (front), rises from the floor along y = d */}
      {face(
        { left: 0, top: d - h, width: w, height: h, transformOrigin: "bottom", transform: "rotateX(-90deg)" },
        sideA,
        front,
      )}
      {/* -x side (the other face toward the viewer) */}
      {face(
        { left: 0, top: 0, width: h, height: d, transformOrigin: "left", transform: "rotateY(-90deg)" },
        sideB,
      )}
    </div>
  );
}

/* ─────────────────────────── the vault ─────────────────────────── */

export type VaultMode = "connecte" | "cles" | "souverain";

type VaultProps = {
  mode: VaultMode;
  /** Number of protection rings around the rack (1–3). */
  level: number;
  labels: {
    boundary: string;
    cloud: string;
    inbound: string;
    stay: string;
    /** Second link label for the IA (Connecté) or the client's own keys (Clés propres). */
    ai?: string | null;
    providers?: string | null;
  };
  className?: string;
};

const UNIT = { w: 116, d: 96, h: 34 };
const RACK = { x: 172, y: 182 };

/**
 * Isometric scene for the self-hosted offer: the client's rack sits inside its
 * boundary (1–3 rings = isolation level). Public tender files, read once by
 * IZEMX, flow IN along a dashed link; the client's data never leaves. Clés
 * propres adds a link to the client's own AI providers; Souverain adds a GPU
 * box inside the boundary and no outside AI link. Desktop: tilts toward the
 * cursor. Decorative: the same facts are written next to it.
 */
export function Vault({ mode, level, labels, className }: VaultProps) {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 16 });
  const sy = useSpring(py, { stiffness: 50, damping: 16 });
  const rotZ = useTransform(sx, (v) => -45 + v * 7);
  const rotX = useTransform(sy, (v) => 58 - v * 5);

  useEffect(() => {
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      px.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width)));
      py.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height)));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, px, py]);

  const units = [0, 1, 2, 3];

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("relative mx-auto aspect-[520/440] w-full max-w-[560px] select-none", className)}
    >
      {/* the isometric floor */}
      <div className="absolute inset-0 [perspective:1800px]">
        <motion.div
          className="absolute top-[54%] left-1/2 h-[460px] w-[460px] -ms-[230px] -mt-[230px] scale-[0.56] sm:scale-[0.9] [transform-style:preserve-3d]"
          style={{ rotateX: reduce ? 58 : rotX, rotateZ: reduce ? -45 : rotZ }}
        >
          {/* platform */}
          <Cuboid w={400} d={400} h={14} x={30} y={30} top="linear-gradient(rgba(44,86, 151,0.07) 1px, transparent 1px) 0 0 / 40px 40px, linear-gradient(90deg, rgba(44,86, 151,0.07) 1px, transparent 1px) 0 0 / 40px 40px, #f7f9fc" sideA="#c3d2e6" sideB="#d6e1ef" />

          {/* protection rings (isolation level) */}
          <AnimatePresence>
            {[1, 2, 3].slice(0, level).map((r) => {
              const R = 70 + r * 42;
              return (
                <motion.div
                  key={r}
                  className="absolute [transform-style:preserve-3d]"
                  style={{ left: 230 - R, top: 230 - R, width: R * 2, height: R * 2, transform: "translateZ(15px)" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.div
                    className="size-full rounded-full border-2 border-dashed border-[#2c5697]"
                    style={{ boxShadow: "0 0 24px rgba(44,86, 151,0.25), inset 0 0 30px rgba(44,86, 151,0.18)" }}
                    animate={reduce ? { opacity: 0.8 } : { opacity: [0.85, 0.45, 0.85], rotate: r % 2 ? 360 : -360 }}
                    transition={{
                      opacity: { duration: 3, repeat: Infinity, delay: r * 0.4 },
                      rotate: { duration: 40 + r * 10, repeat: Infinity, ease: "linear" },
                    }}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* the rack: four server units */}
          {units.map((u) => (
            <Cuboid
              key={u}
              w={UNIT.w}
              d={UNIT.d}
              h={UNIT.h - 4}
              x={RACK.x}
              y={RACK.y}
              z={14 + u * UNIT.h}
              top="#173653"
              sideA="#00263e"
              sideB="#0d2f4a"
              front={<UnitFace index={u} run={!reduce} />}
            />
          ))}

          {/* Souverain: a GPU box inside the boundary */}
          <AnimatePresence>
            {mode === "souverain" && (
              <motion.div
                className="absolute inset-0 [transform-style:preserve-3d]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Cuboid
                  w={70}
                  d={70}
                  h={46}
                  x={300}
                  y={300}
                  z={14}
                  top="#2c5697"
                  sideA="#24497f"
                  sideB="#2a5190"
                  front={<div className="flex size-full items-center justify-center text-[10px] font-bold tracking-widest text-white/90">GPU</div>}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* links drawn in screen space over the scene */}
      <svg viewBox="0 0 520 440" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id="vault-link" x1="0" x2="1">
            <stop offset="0" stopColor="#2c5697" stopOpacity="0.2" />
            <stop offset="1" stopColor="#2c5697" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        {/* inbound: public tender files read by IZEMX */}
        <path id="vault-in" d="M92 92 C 160 96, 210 130, 252 178" fill="none" stroke="url(#vault-link)" strokeWidth="2" strokeDasharray="6 6" />
        {!reduce &&
          [0, 1, 2].map((i) => (
            <circle key={i} r="4.5" fill="#2c5697">
              <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${i * 0.8}s`}>
                <mpath href="#vault-in" />
              </animateMotion>
            </circle>
          ))}
        {/* Clés propres: link to the client's own AI providers */}
        {mode === "cles" && (
          <>
            <path id="vault-keys" d="M428 92 C 380 96, 330 130, 292 178" fill="none" stroke="#00263e" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 6" />
            {!reduce &&
              [0, 1].map((i) => (
                <circle key={i} r="3.5" fill="#00263e">
                  <animateMotion dur="2s" repeatCount="indefinite" begin={`${i}s`} keyPoints="1;0" keyTimes="0;1" calcMode="linear">
                    <mpath href="#vault-keys" />
                  </animateMotion>
                </circle>
              ))}
          </>
        )}
      </svg>

      {/* nodes */}
      <Node className="top-[12%] left-[2%]" icon={<Cloud className="size-4" />} title={labels.cloud} sub={labels.ai ?? labels.inbound} />
      <AnimatePresence>
        {mode === "cles" && labels.providers && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Node className="top-[12%] right-[2%]" icon={<KeyRound className="size-4" />} title={labels.providers} sub="OpenAI · Anthropic · Google" dark />
          </motion.div>
        )}
        {mode === "souverain" && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Node className="top-[12%] right-[2%]" icon={<Cpu className="size-4" />} title="Modèles ouverts" sub="sur votre serveur GPU" dark />
          </motion.div>
        )}
      </AnimatePresence>

      {/* the client's side */}
      <p className="type-label absolute bottom-[4%] left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 whitespace-nowrap text-foreground shadow-elevated">
        <Lock className="size-3.5 text-primary" />
        {labels.stay}
      </p>
      <p className="type-meta absolute top-[44%] right-0 hidden tracking-[0.12em] text-accent-ink uppercase sm:block">
        {labels.boundary}
      </p>
    </div>
  );
}

/** Front of a server unit: drive slots and two blinking status lights. */
function UnitFace({ index, run }: { index: number; run: boolean }) {
  return (
    <div className="flex size-full items-center gap-1.5 px-2.5">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="h-1 w-3 rounded-full bg-white/15" />
      ))}
      <span className="ms-auto flex gap-1">
        <span
          className={cn("size-1.5 rounded-full bg-[#5fd39a]", run && "animate-pulse")}
          style={{ animationDelay: `${index * 0.35}s` }}
        />
        <span
          className={cn("size-1.5 rounded-full bg-[#ff9a3d]", run && "animate-pulse")}
          style={{ animationDelay: `${index * 0.5 + 0.2}s` }}
        />
      </span>
    </div>
  );
}

function Node({
  className,
  icon,
  title,
  sub,
  dark = false,
}: {
  className: string;
  icon: ReactNode;
  title: string;
  sub: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "absolute flex items-center gap-2.5 rounded-xl border px-3 py-2 shadow-elevated",
        dark ? "border-[#00263e] bg-[#00263e] text-[#f3f6fa]" : "border-border bg-card text-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-lg",
          dark ? "bg-white/10 text-[#95bcff]" : "bg-primary/10 text-primary",
        )}
      >
        {icon}
      </span>
      <span className="leading-tight">
        <span className="block text-[13px] font-bold">{title}</span>
        <span className={cn("block text-xs", dark ? "text-[#f3f6fa]/70" : "text-muted-foreground")}>{sub}</span>
      </span>
    </div>
  );
}
