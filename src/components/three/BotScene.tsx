import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import type { AgentKey } from "@/config/images";
import { AmnayBot, type BotPose } from "./AmnayBot";
import { SceneCanvas } from "./SceneCanvas";

/** Bot size inside every square bot scene (fallback images share this framing). */
export const BOT_SCENE_SIZE = 0.9;
const SPIN_S = 0.9;

/**
 * A single bot in a square box: steps story, CTA wave, success thumbs-up,
 * 404 confusion, empty states. Pose changes are smoothed by the bot itself.
 */
export default function BotScene({
  pose,
  popIn = false,
  capture,
}: {
  pose: BotPose;
  popIn?: boolean;
  capture?: boolean | undefined;
}) {
  return (
    <SceneCanvas capture={capture}>
      <AmnayBot pose={pose} size={BOT_SCENE_SIZE} popIn={popIn} />
    </SceneCanvas>
  );
}

/**
 * Agents section: one bot in the centre. A new agent makes it spin once and
 * swap its accessory halfway through the turn.
 */
export function AgentBotScene({ agent, capture }: { agent: AgentKey; capture?: boolean }) {
  return (
    <SceneCanvas capture={capture}>
      <SpinningAgent agent={agent} />
    </SceneCanvas>
  );
}

function SpinningAgent({ agent }: { agent: AgentKey }) {
  const clock = useThree((s) => s.clock);
  const spin = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(agent);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (agent === shown) return;
    startedAt.current = clock.elapsedTime;
    const t = setTimeout(() => setShown(agent), (SPIN_S * 1000) / 2);
    return () => clearTimeout(t);
  }, [agent, shown, clock]);

  useFrame(({ clock: c }) => {
    const g = spin.current;
    if (!g) return;
    const s = startedAt.current;
    if (s === null) return;
    const u = Math.min(1, (c.elapsedTime - s) / SPIN_S);
    const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
    g.rotation.y = e * Math.PI * 2;
    if (u >= 1) {
      g.rotation.y = 0;
      startedAt.current = null;
    }
  });

  return (
    <group ref={spin}>
      <AmnayBot accessory={shown} size={BOT_SCENE_SIZE} />
    </group>
  );
}
