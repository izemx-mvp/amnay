import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from "react";
import { ScoreBadge } from "@/components/shared/ScoreBadge";
import type { AgentKey } from "@/config/images";
import { cn } from "@/lib/utils";
import type { BotPose } from "./AmnayBot";
import { use3DSupport } from "./support";

/*
 * Entry points for the 3D bot scenes. This file never imports three.js: each
 * scene is a lazy chunk, fetched on the client once 3D is allowed and the box
 * is near the screen. Until then (SSR, loading, reduced motion, no WebGL,
 * low-power device) the same box shows a pre-rendered image of the bot in the
 * same pose and framing (public/images/bot3d/, rendered from the 3D bot).
 * Canvases and fallbacks are decorative: the HTML carries the information.
 */

const HeroScene = lazy(() => import("./HeroScene"));
const BotScene = lazy(() => import("./BotScene"));
const AgentBotScene = lazy(() => import("./BotScene").then((m) => ({ default: m.AgentBotScene })));

const DIR = "/images/bot3d";
/** Fallback image for a pose (same framing as BotScene). */
const poseFallback = (pose: BotPose) => `${DIR}/bot-${pose.toLowerCase()}.webp`;

/** True once the box has come near the viewport (display:none boxes never do). */
function useSeenOnce(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || seen || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setSeen(true);
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, enabled, seen]);
  return seen;
}

function Stage<P extends object>({
  className,
  fallback,
  eager = false,
  Scene,
  props,
  overlay,
}: {
  /** Must give the box a fixed size (aspect-ratio or explicit width/height). */
  className: string;
  /** Pre-rendered image of this scene, same framing. */
  fallback: string;
  eager?: boolean;
  Scene: ComponentType<P>;
  props: P;
  /** HTML laid over the canvas (3D only). */
  overlay?: ReactNode;
}) {
  const ok = use3DSupport();
  const box = useRef<HTMLDivElement>(null);
  const near = useSeenOnce(box, ok);
  const still = (
    <img
      src={fallback}
      alt=""
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="absolute inset-0 size-full object-contain select-none"
    />
  );
  return (
    <div ref={box} aria-hidden className={cn("relative", className)}>
      {ok && near ? (
        <>
          <Suspense fallback={still}>
            <Scene {...props} />
          </Suspense>
          {overlay}
        </>
      ) : (
        still
      )}
    </div>
  );
}

/** Home hero: light cone, four tender rows, the best one scored 92. */
export function HeroBot3D({ className, tilt }: { className: string; tilt: boolean }) {
  const badge = useRef<HTMLDivElement>(null);
  return (
    <Stage
      className={className}
      fallback={`${DIR}/hero.webp`}
      eager
      Scene={HeroScene}
      props={{ tilt, badge }}
      overlay={
        // positioned every frame from the best row in 3D
        <div
          ref={badge}
          className="pointer-events-none absolute top-0 left-0 opacity-0 select-none"
        >
          <ScoreBadge score={92} />
        </div>
      }
    />
  );
}

/** Agents section: the bot spins and swaps its accessory per agent. */
export function AgentBot3D({ className, agent }: { className: string; agent: AgentKey }) {
  return (
    <Stage
      className={className}
      fallback={`${DIR}/agent-${agent}.webp`}
      Scene={AgentBotScene}
      props={{ agent }}
    />
  );
}

/**
 * A small bot in a pose. `tile`: sits on a sable rounded tile (light sections).
 * `popIn`: springs in when it appears (success states).
 */
export function PoseBot3D({
  className,
  pose,
  popIn = false,
  tile = false,
}: {
  className: string;
  pose: BotPose;
  popIn?: boolean;
  tile?: boolean;
}) {
  return (
    <Stage
      className={cn(tile && "rounded-xl bg-[#e5edf7]", className)}
      fallback={poseFallback(pose)}
      Scene={BotScene}
      props={{ pose, popIn }}
    />
  );
}
