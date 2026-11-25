import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AmnayBot, type BotControls } from "./AmnayBot";
import { botMaterials } from "./botMaterials";
import { PALETTE } from "./palette";
import { SceneCanvas } from "./SceneCanvas";

/** Story loop (s). */
const LOOP = 8;
const ROWS_AT = [0.8, 1.3, 1.8, 2.3];
const BEST = 1;
const PICK_AT = 3.4;
const RESET_AT = 6.8;
const GONE_AT = 7.6;

const BOT_POS: [number, number, number] = [0.62, 0.55, 0];
const PANEL_POS: [number, number, number] = [-0.38, -0.58, 0.35];
const ROW_W = 1.3;
const ROW_H = 0.2;
const ROW_GAP = 0.27;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const x = clamp01((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};

/**
 * Home hero: the bot projects a soft copper cone of light onto a floating panel
 * of four tender rows; rows appear one by one, the best gets a "92" badge (HTML,
 * positioned from the 3D row) and the bot blinks happily. Then it resets.
 * `at`: freeze the story at a time (fallback image capture only).
 */
export default function HeroScene({
  tilt,
  badge,
  capture,
  at,
}: {
  tilt: boolean;
  badge: RefObject<HTMLDivElement | null>;
  capture?: boolean | undefined;
  at?: number | undefined;
}) {
  return (
    <SceneCanvas capture={capture}>
      <HeroStory tilt={tilt} badge={badge} at={at} />
    </SceneCanvas>
  );
}

function Row({
  y,
  refs,
  best,
}: {
  y: number;
  refs: (g: THREE.Group | null) => void;
  best: boolean;
}) {
  const M = botMaterials();
  return (
    <group ref={refs} position={[0, y, 0.03]}>
      {best && (
        <mesh name="frame" material={M.cuivre} position={[0, 0, -0.006]}>
          <boxGeometry args={[ROW_W + 0.05, ROW_H + 0.05, 0.01]} />
        </mesh>
      )}
      <mesh material={M.paper}>
        <boxGeometry args={[ROW_W, ROW_H, 0.015]} />
      </mesh>
      {/* score chip placeholder + two grey lines, no text */}
      <mesh material={M.sable} position={[-ROW_W / 2 + 0.11, 0, 0.01]}>
        <boxGeometry args={[0.14, 0.1, 0.01]} />
      </mesh>
      <mesh material={M.ink} position={[-0.12, 0.035, 0.009]}>
        <planeGeometry args={[0.7, 0.025]} />
      </mesh>
      <mesh material={M.ink} position={[-0.22, -0.035, 0.009]}>
        <planeGeometry args={[0.5, 0.02]} />
      </mesh>
    </group>
  );
}

function HeroStory({
  tilt,
  badge,
  at,
}: {
  tilt: boolean;
  badge: RefObject<HTMLDivElement | null>;
  at?: number | undefined;
}) {
  const controls = useRef<BotControls>({ happyUntil: -1 });
  const face = useRef<THREE.Object3D>(null);
  const panel = useRef<THREE.Group>(null);
  const rows = useRef<(THREE.Group | null)[]>([]);
  const cone = useRef<THREE.Mesh>(null);
  const coneMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: PALETTE.cuivreClair,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const v = useMemo(
    () => ({
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      down: new THREE.Vector3(0, -1, 0),
      p: new THREE.Vector3(),
    }),
    [],
  );
  const happyLoop = useRef(-1);

  useEffect(() => () => coneMat.dispose(), [coneMat]);

  useFrame(({ clock, camera, size }) => {
    const now = clock.elapsedTime;
    const t = at ?? now % LOOP;
    const loop = Math.floor(now / LOOP);
    const out = 1 - smooth(RESET_AT, GONE_AT, t);

    // rows appear one by one, the best one gets a copper frame
    rows.current.forEach((g, i) => {
      if (!g) return;
      const k = smooth(ROWS_AT[i] ?? 0, (ROWS_AT[i] ?? 0) + 0.35, t) * out;
      g.scale.set(Math.max(k, 0.0001), Math.max(k, 0.0001), 1);
      g.visible = k > 0.01;
      const frame = g.getObjectByName("frame");
      if (frame) frame.visible = t >= PICK_AT && t < RESET_AT + 0.4;
    });

    // happy blink once per loop when the best row is picked
    if (t >= PICK_AT && happyLoop.current !== loop && at === undefined) {
      happyLoop.current = loop;
      controls.current.happyUntil = now + 0.9;
    }
    if (at !== undefined && t >= PICK_AT && t < PICK_AT + 0.9)
      controls.current.happyUntil = now + 1;

    // light cone from the face to the panel
    const c = cone.current;
    if (c && face.current && panel.current) {
      face.current.getWorldPosition(v.a);
      panel.current.getWorldPosition(v.b);
      v.dir.subVectors(v.b, v.a);
      const len = v.dir.length();
      c.position.copy(v.a).addScaledVector(v.dir, 0.5);
      c.quaternion.setFromUnitVectors(v.down, v.dir.normalize());
      c.scale.set(1, len, 1);
      coneMat.opacity = 0.09 * smooth(0.1, 0.7, t) * out;
    }

    // HTML badge beside the best row
    const b = badge.current;
    const best = rows.current[BEST];
    if (b && best) {
      v.p.set(ROW_W / 2 + 0.05, 0, 0.05);
      best.localToWorld(v.p).project(camera);
      const x = (v.p.x * 0.5 + 0.5) * size.width;
      const y = (-v.p.y * 0.5 + 0.5) * size.height;
      const o =
        smooth(PICK_AT + 0.1, PICK_AT + 0.4, t) * (1 - smooth(RESET_AT - 0.2, RESET_AT + 0.2, t));
      b.style.opacity = String(o);
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-30%, -50%) scale(${(0.85 + o * 0.15).toFixed(3)})`;
    }
  });

  return (
    <>
      <AmnayBot
        position={BOT_POS}
        size={0.78}
        facing={[0.28, -0.42]}
        lookAtPointer={tilt}
        controls={controls}
        faceRef={face}
      />
      <mesh ref={cone} material={coneMat}>
        {/* open cone, apex at +0.5: flipped by the -y alignment above */}
        <coneGeometry args={[0.72, 1, 24, 1, true]} />
      </mesh>
      <group ref={panel} position={PANEL_POS} rotation={[-0.12, 0.28, 0.02]}>
        <mesh material={botMaterials().sable} position={[0, 0, -0.01]}>
          <boxGeometry args={[ROW_W + 0.2, ROW_GAP * 4 + 0.1, 0.03]} />
        </mesh>
        {ROWS_AT.map((_, i) => (
          <Row
            key={i}
            y={ROW_GAP * (1.5 - i)}
            best={i === BEST}
            refs={(g) => void (rows.current[i] = g)}
          />
        ))}
      </group>
    </>
  );
}
