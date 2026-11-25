import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { AmnayBot, type BotPose } from "./AmnayBot";
import { SceneCanvas } from "./SceneCanvas";

const damp = THREE.MathUtils.damp;
const clamp = THREE.MathUtils.clamp;

export type GuideMotion = {
  /** Page scroll speed, px/s (positive = scrolling down). */
  scrollVel: MotionValue<number>;
  /** Horizontal flight speed of the guide, px/s (positive = flying right). */
  travelVel: MotionValue<number>;
};

/**
 * The travelling guide, driven every frame by the page (no React re-render):
 *  - in flight it banks into the turn and turns its face toward where it goes;
 *  - it squashes on landing and springs back;
 *  - scrolling makes it lean (it trails behind, like it is being carried).
 */
export default function GuideScene({
  pose,
  side,
  motion,
}: {
  pose: BotPose;
  side: "left" | "right";
  motion: GuideMotion;
}) {
  return (
    <SceneCanvas>
      <Guide pose={pose} side={side} motion={motion} />
    </SceneCanvas>
  );
}

function Guide({
  pose,
  side,
  motion,
}: {
  pose: BotPose;
  side: "left" | "right";
  motion: GuideMotion;
}) {
  const rig = useRef<THREE.Group>(null);
  const squashRig = useRef<THREE.Group>(null);
  const live = useRef({ roll: 0, pitch: 0, yaw: 0, prevSpeed: 0, squash: 0, squashV: 0 });
  // at rest it faces the middle of the page: from the right, dial side showing
  const restYaw = side === "right" ? -0.5 : 0.5;

  useFrame((_, dt) => {
    const g = rig.current;
    const sq = squashRig.current;
    if (!g || !sq) return;
    const d = Math.min(dt, 0.05);
    const s = live.current;

    const travel = clamp(motion.travelVel.get() / 1400, -1, 1);
    const scroll = clamp(motion.scrollVel.get() / 2600, -1, 1);
    const speed = Math.abs(travel);

    // bank into the flight, look where it is going, lean with the scroll
    s.roll = damp(s.roll, -travel * 0.55, 6, d);
    s.yaw = damp(s.yaw, speed > 0.08 ? Math.sign(travel) * 1.1 * Math.min(1, speed * 2) : 0, 4, d);
    s.pitch = damp(s.pitch, scroll * 0.35 + speed * 0.12, 5, d);

    // landing: speed collapses after a real flight → squash impulse
    if (s.prevSpeed > 0.35 && speed < 0.06) s.squashV -= 6;
    s.prevSpeed = speed;
    // damped spring back to 0
    s.squashV += (-s.squash * 120 - s.squashV * 12) * d;
    s.squash += s.squashV * d;

    g.rotation.set(s.pitch, s.yaw, s.roll);
    const k = clamp(s.squash, -0.35, 0.35);
    sq.scale.set(1 - k * 0.6, 1 + k, 1 - k * 0.6);
  });

  return (
    <group ref={rig} position={[0, 0.22, 0]}>
      <group ref={squashRig} position={[0, -0.8, 0]}>
        <group position={[0, 0.8, 0]}>
          <AmnayBot pose={pose} size={1.65} lookAtPointer facing={[0.18, restYaw]} />
        </group>
      </group>
    </group>
  );
}
