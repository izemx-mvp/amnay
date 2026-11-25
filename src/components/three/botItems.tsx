import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { botMaterials } from "./botMaterials";

/*
 * The bot's accessories and props, all from simple low-poly shapes.
 * Coordinates are in bot space: the body is a unit cube centred on the origin,
 * front face at z = +0.5, right side at x = +0.5.
 * Hand items live in hand space: local +z points up out of the fist when the
 * arm is raised forward.
 */

const m = botMaterials;

/* ───────────── hand items ───────────── */

export function Gavel() {
  const M = m();
  return (
    <group>
      <mesh material={M.brun} position={[0, 0, 0.12]}>
        <cylinderGeometry args={[0.018, 0.018, 0.22, 6]} />
      </mesh>
      <mesh material={M.cuivre} position={[0, 0, 0.25]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.045, 0.045, 0.16, 8]} />
      </mesh>
    </group>
  );
}

export function Pen() {
  const M = m();
  return (
    <group rotation-x={0.25}>
      <mesh material={M.cuivre} position={[0, 0, 0.02]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, 0.24, 6]} />
      </mesh>
      <mesh material={M.brun} position={[0, 0, -0.13]} rotation-x={-Math.PI / 2}>
        <coneGeometry args={[0.02, 0.06, 6]} />
      </mesh>
    </group>
  );
}

export function Stamp() {
  const M = m();
  return (
    <group>
      <mesh material={M.brun} position={[0, 0, 0.1]}>
        <sphereGeometry args={[0.04, 8, 6]} />
      </mesh>
      <mesh material={M.brun} position={[0, 0, 0.03]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, 0.1, 6]} />
      </mesh>
      <mesh material={M.cuivre} position={[0, 0, -0.06]}>
        <boxGeometry args={[0.13, 0.1, 0.05]} />
      </mesh>
    </group>
  );
}

export function Magnifier() {
  const M = m();
  return (
    <group>
      <mesh material={M.brun} position={[0, 0, 0.08]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.018, 0.018, 0.14, 6]} />
      </mesh>
      <mesh material={M.brun} position={[0, 0, 0.24]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.08, 0.016, 6, 14]} />
      </mesh>
      <mesh material={M.beam} position={[0, 0, 0.24]} rotation-x={Math.PI / 2}>
        <circleGeometry args={[0.075, 14]} />
      </mesh>
    </group>
  );
}

export function Thumb() {
  const M = m();
  return (
    <mesh material={M.limb} position={[0, 0.015, 0.08]}>
      <boxGeometry args={[0.035, 0.035, 0.07]} />
    </mesh>
  );
}

/* ───────────── shared pieces ───────────── */

const LINES = [0.8, 0.6, 0.72, 0.5];

/** Ivory sheet with grey lines (no text). `grow` reveals lines over time. */
function Sheet({
  w,
  h,
  lines = 3,
  grow = false,
}: {
  w: number;
  h: number;
  lines?: number;
  grow?: boolean;
}) {
  const M = m();
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!grow || !ref.current) return;
    const u = (clock.elapsedTime % 4) / 4;
    ref.current.children.forEach((c, i) => {
      const k = THREE.MathUtils.clamp(u * lines - i, 0, 1);
      c.scale.x = Math.max(0.001, k);
    });
  });
  return (
    <group>
      <mesh material={M.paper}>
        <boxGeometry args={[w, h, 0.012]} />
      </mesh>
      <group ref={ref}>
        {LINES.slice(0, lines).map((lw, i) => (
          <mesh
            key={i}
            material={M.ink}
            position={[
              -w * 0.4 + (w * lw * 0.8) / 2,
              h * (0.3 - i * (0.6 / Math.max(1, lines - 1))),
              0.008,
            ]}
          >
            <planeGeometry args={[w * lw * 0.8, h * 0.05]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Gentle bob for floating props. */
function Bob({
  children,
  position,
  rotation,
  speed = 1.4,
  amp = 0.04,
  phase = 0,
}: {
  children: React.ReactNode;
  position: [number, number, number];
  rotation?: [number, number, number];
  speed?: number;
  amp?: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current)
      ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + phase) * amp;
  });
  return (
    <group ref={ref} position={position} rotation={rotation ?? [0, 0, 0]}>
      {children}
    </group>
  );
}

/* ───────────── accessories ───────────── */

/** Éclaireur: small radar dish on top with a sweeping beam. */
export function RadarDish() {
  const M = m();
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (head.current) head.current.rotation.y = Math.sin(clock.elapsedTime * 1.2) * 1.1;
  });
  return (
    <group position={[0, 0.5, 0]}>
      <mesh material={M.brun} position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.025, 0.035, 0.14, 6]} />
      </mesh>
      <group ref={head} position={[0, 0.16, 0]}>
        <group rotation-x={0.9}>
          <mesh material={M.limb} rotation-x={Math.PI}>
            <sphereGeometry args={[0.16, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
          </mesh>
          <mesh material={M.dial} position={[0, 0.02, 0]}>
            <sphereGeometry args={[0.025, 6, 4]} />
          </mesh>
          {/* beam: cone opening away from the dish */}
          <mesh material={M.beam} position={[0, 0.45, 0]} rotation-x={Math.PI}>
            <coneGeometry args={[0.2, 0.9, 16, 1, true]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Lecteur: round glasses on the face. */
export function Glasses() {
  const M = m();
  return (
    <group position={[0, 0.1, 0.53]}>
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} material={M.brun} position={[x, 0, 0]}>
          <torusGeometry args={[0.1, 0.016, 6, 16]} />
        </mesh>
      ))}
      <mesh material={M.brun}>
        <boxGeometry args={[0.12, 0.018, 0.018]} />
      </mesh>
    </group>
  );
}

/** Open document (two pages), floating. */
function OpenDoc() {
  return (
    <group>
      <group position={[-0.17, 0, 0]} rotation-y={0.35}>
        <Sheet w={0.32} h={0.42} lines={4} />
      </group>
      <group position={[0.17, 0, 0]} rotation-y={-0.35}>
        <Sheet w={0.32} h={0.42} lines={4} />
      </group>
    </group>
  );
}

export function DocBeside() {
  return (
    <Bob position={[-0.98, 0.05, 0.25]} rotation={[0, 0.5, 0.05]}>
      <OpenDoc />
    </Bob>
  );
}

/** Read pose: the document held in front, below the eyes. */
export function DocInFront() {
  return (
    <Bob position={[0, -0.62, 0.8]} rotation={[-0.75, 0, 0]} amp={0.02}>
      <OpenDoc />
    </Bob>
  );
}

/** Juge: floating green check, pulsing with the gavel taps. */
export function GreenCheck() {
  const M = m();
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const tap = Math.max(0, Math.sin(clock.elapsedTime * 5));
    ref.current.scale.setScalar(1 + tap ** 6 * 0.18);
  });
  return (
    <Bob position={[0.95, 0.55, 0.15]} phase={1}>
      <group ref={ref} rotation-z={-0.1}>
        <mesh material={M.succes} position={[-0.07, -0.02, 0]} rotation-z={0.8}>
          <boxGeometry args={[0.07, 0.17, 0.06]} />
        </mesh>
        <mesh material={M.succes} position={[0.06, 0.06, 0]} rotation-z={-0.62}>
          <boxGeometry args={[0.07, 0.34, 0.06]} />
        </mesh>
      </group>
    </Bob>
  );
}

/** Rédacteur / write pose: the sheet the pen writes on, lines appearing. */
export function WritingSheet() {
  return (
    <group position={[0.62, -0.72, 0.62]} rotation={[-1.15, 0, -0.25]}>
      <Sheet w={0.42} h={0.54} lines={4} grow />
    </group>
  );
}

/** Greffier: a folder with a seal that appears after each stamp. */
export function SealedFolder() {
  const M = m();
  const seal = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!seal.current) return;
    const u = (clock.elapsedTime * 3) / Math.PI;
    const k = THREE.MathUtils.clamp((u % 1) * 4 - 1.5, 0, 1);
    seal.current.scale.setScalar(Math.max(0.001, k));
  });
  return (
    <group position={[0.62, -0.74, 0.6]} rotation={[-1.2, 0, -0.2]}>
      <mesh material={M.sable}>
        <boxGeometry args={[0.5, 0.38, 0.03]} />
      </mesh>
      <mesh material={M.cuivre} position={[-0.12, 0.2, 0]}>
        <boxGeometry args={[0.2, 0.05, 0.03]} />
      </mesh>
      <mesh ref={seal} material={M.dial} position={[0.08, -0.03, 0.025]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 12]} />
      </mesh>
    </group>
  );
}

/** Analyste: two floating bar charts with gently moving bars. */
export function BarCharts() {
  const M = m();
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const heights = useMemo(() => [0.18, 0.3, 0.24, 0.12, 0.26, 0.34], []);
  useFrame(({ clock }) => {
    bars.current.forEach((b, i) => {
      if (!b) return;
      const h = (heights[i] ?? 0.2) * (1 + 0.25 * Math.sin(clock.elapsedTime * 1.6 + i));
      b.scale.y = h;
      b.position.y = h / 2;
    });
  });
  return (
    <>
      {[
        { at: [-1.0, 0.18, 0.1] as [number, number, number], first: 0, phase: 0 },
        { at: [-0.92, -0.42, 0.35] as [number, number, number], first: 3, phase: 1.6 },
      ].map(({ at, first, phase }) => (
        <Bob key={first} position={at} rotation={[0, 0.45, 0]} phase={phase}>
          <mesh material={M.brun} position={[0, -0.01, 0]}>
            <boxGeometry args={[0.36, 0.02, 0.08]} />
          </mesh>
          {[0, 1, 2].map((j) => (
            <mesh
              key={j}
              ref={(el) => {
                bars.current[first + j] = el;
              }}
              material={j === 1 ? M.dial : M.paper}
              position={[-0.11 + j * 0.11, 0.1, 0]}
            >
              <boxGeometry args={[0.07, 1, 0.07]} />
            </mesh>
          ))}
        </Bob>
      ))}
    </>
  );
}

/** Vigie: small lighthouse lamp on top with a turning beam. */
export function LighthouseLamp() {
  const M = m();
  const beam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (beam.current) beam.current.rotation.y = clock.elapsedTime * 1.4;
  });
  return (
    <group position={[0, 0.5, 0]}>
      <mesh material={M.brun} position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.1, 8]} />
      </mesh>
      <mesh material={M.glow} position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.12, 8]} />
      </mesh>
      <mesh material={M.brun} position={[0, 0.27, 0]}>
        <coneGeometry args={[0.11, 0.1, 8]} />
      </mesh>
      <group ref={beam} position={[0, 0.16, 0]}>
        <mesh material={M.beam} position={[0.45, 0, 0]} rotation-z={Math.PI / 2}>
          <coneGeometry args={[0.12, 0.8, 12, 1, true]} />
        </mesh>
      </group>
    </group>
  );
}

/** Vigie: a small bell, swinging. */
export function Bell() {
  const M = m();
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0.16),
          new THREE.Vector2(0.05, 0.15),
          new THREE.Vector2(0.08, 0.08),
          new THREE.Vector2(0.1, -0.02),
          new THREE.Vector2(0.13, -0.06),
          new THREE.Vector2(0.0, -0.06),
        ],
        10,
      ),
    [],
  );
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 3) * 0.35;
  });
  return (
    <Bob position={[0.95, 0.5, 0.1]} phase={0.7}>
      <group ref={ref}>
        <mesh geometry={geo} material={M.dial} position={[0, -0.16, 0]} />
        <mesh material={M.brun} position={[0, -0.25, 0]}>
          <sphereGeometry args={[0.03, 6, 4]} />
        </mesh>
      </group>
    </Bob>
  );
}

/** Scan pose: a soft fan of light sweeping out of the face. */
export function ScanBeam() {
  const M = m();
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 1.5) * 0.45;
  });
  return (
    <group ref={ref} position={[0, 0.1, 0.52]}>
      <mesh material={M.beam} position={[0, 0, 0.6]} rotation-x={-Math.PI / 2}>
        <coneGeometry args={[0.45, 1.2, 16, 1, true]} />
      </mesh>
    </group>
  );
}
