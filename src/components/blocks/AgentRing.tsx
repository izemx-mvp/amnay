import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { LoopVideo } from "@/components/shared/LoopVideo";
import { agentImage, agentKey } from "@/config/images";
import type { Agent } from "@/content/product";
import { cn } from "@/lib/utils";

const RADIUS_X = 270; // horizontal half-width of the ring, px

type AgentRingProps = {
  agents: readonly Agent[];
  active: number;
  onSelect: (index: number) => void;
};

/**
 * The 7 agents on a rotating 3D carousel. The selected agent comes to the
 * front (big, sharp, lit); the others recede around the ring (smaller,
 * blurred, dimmer) and pass behind it. Click an agent or drag sideways to turn
 * the ring. One continuous `turn` value drives every card, so rotations always
 * take the shortest way round.
 */
export function AgentRing({ agents, active, onSelect }: AgentRingProps) {
  const reduce = useReducedMotion();
  const n = agents.length;
  const turn = useMotionValue(active);

  useEffect(() => {
    const cur = turn.get();
    // shortest way round to the new index
    let target = active;
    const base = Math.round(cur / n) * n;
    const candidates = [base + active - n, base + active, base + active + n];
    target = candidates.reduce((a, b) => (Math.abs(b - cur) < Math.abs(a - cur) ? b : a));
    const ctrl = reduce
      ? (turn.set(target), undefined)
      : animate(turn, target, { type: "spring", stiffness: 70, damping: 16 });
    return () => ctrl?.stop();
  }, [active, n, reduce, turn]);

  const go = (delta: number) => onSelect((((active + delta) % n) + n) % n);

  return (
    <motion.div
      className="relative mx-auto h-[420px] w-full max-w-[660px] touch-pan-y select-none"
      onPanEnd={(_, info) => {
        if (info.offset.x < -40) go(1);
        else if (info.offset.x > 40) go(-1);
      }}
    >
      {agents.map((agent, i) => (
        <RingCard
          key={agent.name}
          agent={agent}
          index={i}
          count={n}
          turn={turn}
          onClick={() => onSelect(i)}
          isActive={i === active}
        />
      ))}
    </motion.div>
  );
}

function RingCard({
  agent,
  index,
  count,
  turn,
  onClick,
  isActive,
}: {
  agent: Agent;
  index: number;
  count: number;
  turn: MotionValue<number>;
  onClick: () => void;
  isActive: boolean;
}) {
  const key = agentKey(agent.name);
  const img = key ? agentImage(key) : undefined;

  // angle of this card on the ring: 0 = front, π = back
  const angle = useTransform(turn, (t) => ((index - t) / count) * Math.PI * 2);
  const x = useTransform(angle, (a) => Math.sin(a) * RADIUS_X);
  const depth = useTransform(angle, (a) => (Math.cos(a) + 1) / 2); // 1 front → 0 back
  const scale = useTransform(depth, (d) => 0.3 + d * d * 0.95);
  const y = useTransform(depth, (d) => (1 - d) * -120);
  const opacity = useTransform(depth, (d) => 0.15 + d * d * 0.85);
  const blur = useTransform(depth, (d) => `blur(${((1 - d) * 3).toFixed(2)}px)`);
  const zIndex = useTransform(depth, (d) => Math.round(d * 100));
  const rotateY = useTransform(angle, (a) => Math.sin(a) * -28);

  if (!img) return null;

  return (
    <motion.button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onClick}
      className="absolute top-[52%] left-1/2 -ms-[130px] -mt-[130px] w-[260px] cursor-pointer mix-blend-lighten [perspective:800px] outline-none"
      style={{ x, y, scale, opacity, zIndex, filter: blur }}
    >
      <motion.span className="mask-edge-soft relative block w-full" style={{ rotateY }}>
        <img
          src={img.src}
          width={img.width}
          height={img.height}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="block w-full"
        />
        {/* only the front agent plays; the others stay still */}
        {img.video && <LoopVideo src={img.video.src} active={isActive} />}
      </motion.span>
      <span
        className={cn(
          "type-label absolute inset-x-0 -bottom-1 text-center tracking-[0.08em] uppercase transition-opacity duration-300",
          isActive ? "text-accent-ink opacity-100" : "opacity-0",
        )}
      >
        {agent.name}
      </span>
    </motion.button>
  );
}

