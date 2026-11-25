import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { AgentKey } from "@/config/images";
import { botMaterials } from "./botMaterials";
import {
  Bell,
  BarCharts,
  DocBeside,
  DocInFront,
  Gavel,
  Glasses,
  GreenCheck,
  LighthouseLamp,
  Magnifier,
  Pen,
  RadarDish,
  ScanBeam,
  SealedFolder,
  Stamp,
  Thumb,
  WritingSheet,
} from "./botItems";
import { BOT_BODY } from "./palette";

export type BotPose =
  "idle" | "wave" | "thumbsUp" | "confused" | "sleep" | "scan" | "read" | "judge" | "write";
export type BotAccessory = "none" | AgentKey;

/** Live inputs a scene can drive without re-rendering. */
export type BotControls = {
  /** Clock time until which the bot shows happy eyes. */
  happyUntil: number;
};

type AmnayBotProps = {
  pose?: BotPose;
  accessory?: BotAccessory;
  /** Turn the face toward the cursor (max ~25°). Desktop only; the caller decides. */
  lookAtPointer?: boolean;
  /** 1 = a unit cube body. */
  size?: number;
  position?: [number, number, number];
  /** Resting orientation [pitch, yaw] in radians. Default: three-quarter view, dial side showing. */
  facing?: [number, number];
  /** Scale in with a little spring when mounted (success states). */
  popIn?: boolean;
  /** Offsets the blink timing between several bots. */
  seed?: number;
  controls?: RefObject<BotControls>;
  /** Marker at the centre of the face, for effects anchored to it (light cone). */
  faceRef?: RefObject<THREE.Object3D | null>;
};

const damp = THREE.MathUtils.damp;
/** ~0.6 s pose transitions. */
const EASE = 6;
const LOOK_MAX = THREE.MathUtils.degToRad(25);
const C = 0.075; // chamfer

/* Face and panel layout, read off the reference render. */
const EYE_X = 0.185;
const EYE_Y = 0.115;
const SIDE_SEAMS_Z = [0.3, -0.27];
const BAND_SEAMS_X = [-0.17, 0.2];

/* ───────────── body geometry ───────────── */

let bodyGeo: THREE.ExtrudeGeometry | null = null;

/**
 * Unit cube with every edge chamfered (octagon outline + one-step bevel),
 * vertex-coloured: front in the body colour, top and right side lighter.
 */
function bodyGeometry() {
  if (bodyGeo) return bodyGeo;
  const s = 0.5 - C;
  const k = C;
  const shape = new THREE.Shape();
  shape.moveTo(-s + k, -s);
  shape.lineTo(s - k, -s);
  shape.lineTo(s, -s + k);
  shape.lineTo(s, s - k);
  shape.lineTo(s - k, s);
  shape.lineTo(-s + k, s);
  shape.lineTo(-s, s - k);
  shape.lineTo(-s, -s + k);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 1 - 2 * C,
    bevelEnabled: true,
    bevelThickness: C,
    bevelSize: C,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.translate(0, 0, -(1 - 2 * C) / 2);
  const geo = g.index ? (g.toNonIndexed() as THREE.ExtrudeGeometry) : g;
  geo.computeVertexNormals();

  // Front stays white; top, sides and chamfers a touch greyer, so the cube's
  // edges read even under flat light (as in the reference render).
  // Neutral white: the v2 scene lights are already cool (gris bleuté / brume).
  const white = new THREE.Color(BOT_BODY);
  const front = white.clone();
  const top = white.clone().multiplyScalar(0.94);
  const side = white.clone().multiplyScalar(0.88);
  const chamfer = white.clone().multiplyScalar(0.97);
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    n.subVectors(c, b).cross(a.clone().sub(b)).normalize();
    const col =
      Math.abs(n.z) > 0.9 ? front : n.y > 0.9 ? top : Math.abs(n.x) > 0.9 ? side : chamfer;
    for (let j = 0; j < 3; j++) col.toArray(colors, (i + j) * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  bodyGeo = geo;
  return geo;
}

let bandGeo: THREE.ExtrudeGeometry | null = null;

/** Top of the peach band (the seam line), as in the reference: ~a quarter up. */
const BAND_TOP = -0.25;
/** The band stands this much proud of the body. */
const BAND_GROW = 0.012;
/** Surface of the band faces (things drawn on the band sit just outside). */
const ON_BAND = 0.5 + BAND_GROW + 0.003;

/**
 * Peach band: a chamfered slab a hair larger than the body. Its wall runs from
 * the seam down to the bottom chamfer, and its own bevel *is* the chamfered
 * underside (peach in the reference). The top bevel tucks inside the body.
 */
function bandGeometry() {
  if (bandGeo) return bandGeo;
  const s0 = 0.5 - C + BAND_GROW;
  // smaller plan chamfer than the body's, so the body's corner edges stay inside
  const k = C - 0.03;
  const shape = new THREE.Shape();
  shape.moveTo(-s0 + k, -s0);
  shape.lineTo(s0 - k, -s0);
  shape.lineTo(s0, -s0 + k);
  shape.lineTo(s0, s0 - k);
  shape.lineTo(s0 - k, s0);
  shape.lineTo(-s0 + k, s0);
  shape.lineTo(-s0, s0 - k);
  shape.lineTo(-s0, -s0 + k);
  shape.closePath();
  const wall = -0.5 + C - BAND_TOP; // negative: height of the straight wall, as a distance
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: -wall,
    bevelEnabled: true,
    bevelThickness: C + BAND_GROW,
    bevelSize: C,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.rotateX(Math.PI / 2); // outline flat (XZ), extrusion goes down from y = 0
  g.translate(0, BAND_TOP, 0);
  const geo = g.index ? (g.toNonIndexed() as THREE.ExtrudeGeometry) : g;
  geo.computeVertexNormals();
  bandGeo = geo;
  return geo;
}

/* ───────────── pointer (shared) ───────────── */

const pointer = { x: 0, y: 0, active: false };
let pointerUsers = 0;
const onPointer = (e: PointerEvent) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.active = true;
};

/* ───────────── pose → parts ───────────── */

type HandMode = "none" | "wave" | "thumb" | "gavel" | "pen" | "stamp" | "magnifier";

function handMode(pose: BotPose, acc: BotAccessory): HandMode {
  if (pose === "wave") return "wave";
  if (pose === "thumbsUp") return "thumb";
  if (pose === "judge") return "gavel";
  if (pose === "write") return "pen";
  if (pose !== "idle") return "none";
  if (acc === "juge") return "gavel";
  if (acc === "redacteur") return "pen";
  if (acc === "greffier") return "stamp";
  if (acc === "analyste") return "magnifier";
  return "none";
}

/** Fades a prop in and out with a scale (keeps it mounted). */
function Fade({ on, children }: { on: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const w = useRef(on ? 1 : 0);
  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    w.current = damp(w.current, on ? 1 : 0, EASE, Math.min(delta, 0.1));
    const s = w.current < 0.01 ? 0 : 1 - (1 - w.current) ** 3;
    g.scale.setScalar(Math.max(s, 0.0001));
    g.visible = s > 0.01;
  });
  return <group ref={ref}>{children}</group>;
}

/* ───────────── arm ───────────── */

/** Two segments and a blocky hand; only shown when a pose needs it. */
function Arm({ side, mode }: { side: 1 | -1; mode: HandMode }) {
  const M = botMaterials();
  const root = useRef<THREE.Group>(null);
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);
  const shown = useRef(0);
  const ang = useRef({ sx: 0, sz: 0, ex: 0, ez: 0 });
  const on = mode !== "none";
  // keep the last item in hand while the arm folds away
  const last = useRef<HandMode>(mode);
  if (on) last.current = mode;
  const shownMode = last.current;

  useFrame(({ clock }, delta) => {
    const d = Math.min(delta, 0.1);
    const t = clock.elapsedTime;
    if (!root.current || !shoulder.current || !elbow.current) return;
    shown.current = damp(shown.current, on ? 1 : 0, EASE, d);
    root.current.scale.setScalar(Math.max(shown.current * 1.3, 0.0001));
    root.current.visible = shown.current > 0.02;

    let sx = 0;
    let sz = 0.15;
    let ex = 0;
    let ez = 0;
    switch (shownMode) {
      case "wave":
        sx = -0.2;
        sz = 2.3;
        ez = 0.55 * Math.sin(t * 7);
        break;
      case "thumb":
        sx = -0.6;
        sz = 1.3;
        ex = -1.4;
        break;
      case "gavel": {
        const strike = Math.max(0, Math.sin(t * 5)) ** 4;
        sx = -0.9 + 0.5 * strike;
        sz = 1.15;
        ex = -1.15;
        break;
      }
      case "pen":
        sx = -0.75 + 0.06 * Math.cos(t * 9);
        sz = 0.42 + 0.07 * Math.sin(t * 9);
        ex = -0.5;
        break;
      case "stamp": {
        const down = Math.abs(Math.sin(t * 1.5)) ** 3;
        sx = -1.05 + 0.35 * down;
        sz = 0.5;
        ex = -0.5;
        break;
      }
      case "magnifier":
        sx = -1.0 + 0.06 * Math.sin(t * 1.2);
        sz = 1.25;
        ex = -1.45;
        break;
    }
    const a = ang.current;
    a.sx = damp(a.sx, sx, EASE, d);
    a.sz = damp(a.sz, sz, EASE, d);
    a.ex = damp(a.ex, ex, EASE, d);
    a.ez = damp(a.ez, ez, 10, d);
    shoulder.current.rotation.set(a.sx, 0, side * a.sz);
    elbow.current.rotation.set(a.ex, 0, side * a.ez);
  });

  return (
    <group ref={root} position={[side * 0.53, -0.3, -0.04]}>
      <group ref={shoulder}>
        <mesh material={M.brun} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.065, 0.065, 0.06, 10]} />
        </mesh>
        <mesh material={M.limb} position={[side * 0.02, -0.12, 0]}>
          <boxGeometry args={[0.08, 0.2, 0.08]} />
        </mesh>
        <group ref={elbow} position={[side * 0.02, -0.23, 0]}>
          <mesh material={M.brun}>
            <sphereGeometry args={[0.048, 8, 6]} />
          </mesh>
          <mesh material={M.limb} position={[0, -0.11, 0]}>
            <boxGeometry args={[0.075, 0.18, 0.075]} />
          </mesh>
          <group position={[0, -0.25, 0]}>
            <mesh material={M.limb}>
              <boxGeometry args={[0.12, 0.1, 0.1]} />
            </mesh>
            <group scale={1.6}>
              {shownMode === "thumb" && <Thumb />}
              {shownMode === "gavel" && <Gavel />}
              {shownMode === "pen" && <Pen />}
              {shownMode === "stamp" && <Stamp />}
              {shownMode === "magnifier" && <Magnifier />}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

/* ───────────── face ───────────── */

function Eye({ x, refs }: { x: number; refs: (g: THREE.Group | null) => void }) {
  const M = botMaterials();
  return (
    <group ref={refs} position={[x, EYE_Y, 0.5]}>
      {/* open: tall rectangle set slightly into the face */}
      <mesh name="open" material={M.brun} position={[0, 0, 0.004]}>
        <boxGeometry args={[0.1, 0.14, 0.02]} />
      </mesh>
      {/* closed / happy: a short curve */}
      <mesh name="arc" material={M.brun} position={[0, -0.02, 0.008]}>
        <torusGeometry args={[0.055, 0.016, 4, 10, Math.PI]} />
      </mesh>
    </group>
  );
}

/* ───────────── the bot ───────────── */

export function AmnayBot({
  pose = "idle",
  accessory = "none",
  lookAtPointer = false,
  size = 1,
  position,
  facing = [0.2, -0.5],
  popIn = false,
  seed = 0,
  controls,
  faceRef,
}: AmnayBotProps) {
  const M = botMaterials();
  const geo = useMemo(bodyGeometry, []);
  const root = useRef<THREE.Group>(null);
  const float = useRef<THREE.Group>(null);
  const look = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const eyes = useRef<(THREE.Group | null)[]>([]);
  const mouth = useRef<THREE.Mesh>(null);
  const born = useRef<number | null>(null);
  const live = useRef({
    y: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    lookX: 0,
    lookY: 0,
    open: 1,
    arc: 0,
    eyeX: 0,
    eyeY: 0,
    eyeTilt: 0,
    mouthW: 1,
    mouthR: 0,
  });
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (!lookAtPointer) return;
    if (pointerUsers++ === 0) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      if (--pointerUsers === 0) window.removeEventListener("pointermove", onPointer);
    };
  }, [lookAtPointer]);

  const hand = handMode(pose, accessory);
  const acc = pose === "idle" ? accessory : "none";

  useFrame(({ clock, camera, gl }, delta) => {
    const t = clock.elapsedTime;
    const d = Math.min(delta, 0.1);
    const s = live.current;
    if (!root.current || !float.current || !look.current) return;

    // pop-in spring
    born.current ??= t;
    const age = t - born.current;
    const pop = popIn ? Math.max(0, 1 - Math.exp(-7 * age) * Math.cos(11 * age)) : 1;
    root.current.scale.setScalar(size * Math.max(pop, 0.0001));

    // float + body attitude per pose
    const sleep = pose === "sleep";
    const bob = Math.sin(t * (sleep ? 0.8 : 1.3) + seed) * (sleep ? 0.03 : 0.06);
    const hop = pose === "thumbsUp" ? Math.abs(Math.sin(t * 3)) * 0.04 : 0;
    s.y = damp(s.y, (sleep ? -0.08 : 0) + bob + hop, 10, d);
    const tgtRx =
      (pose === "read" ? 0.24 : sleep ? 0.14 : pose === "write" ? 0.12 : 0) +
      Math.sin(t * 0.9 + seed) * 0.03;
    const tgtRz =
      (pose === "confused" ? 0.22 : sleep ? 0.08 : pose === "wave" ? 0.08 : 0) +
      Math.sin(t * 0.7 + seed) * 0.04;
    const tgtRy = pose === "scan" ? Math.sin(t * 1.5) * 0.3 : Math.sin(t * 0.5 + seed) * 0.06;
    s.rx = damp(s.rx, tgtRx, EASE, d);
    s.rz = damp(s.rz, tgtRz, EASE, d);
    s.ry = damp(s.ry, tgtRy, EASE, d);
    float.current.position.y = s.y;
    float.current.rotation.set(s.rx, s.ry, s.rz);

    // look toward the pointer (relative to where the bot is on screen)
    let lx = 0;
    let ly = 0;
    if (lookAtPointer && pointer.active) {
      const r = gl.domElement.getBoundingClientRect();
      if (r.width > 0) {
        root.current.getWorldPosition(tmp).project(camera);
        const px = ((pointer.x - r.left) / r.width) * 2 - 1;
        const py = -(((pointer.y - r.top) / r.height) * 2 - 1);
        lx = THREE.MathUtils.clamp((px - tmp.x) * 0.5, -LOOK_MAX, LOOK_MAX);
        ly = THREE.MathUtils.clamp(-(py - tmp.y) * 0.4, -LOOK_MAX * 0.7, LOOK_MAX * 0.7);
      }
    }
    s.lookX = damp(s.lookX, lx, 4, d);
    s.lookY = damp(s.lookY, ly, 4, d);
    look.current.rotation.set(facing[0] + s.lookY, facing[1] + s.lookX, 0);

    // contact shadow: smaller and fainter as the bot rises
    if (shadow.current) {
      const k = 1 - (s.y + 0.1) * 1.6;
      shadow.current.scale.set(1.25 * k, 0.9 * k, 1);
    }

    // eyes: open / blink / happy / sleep / confused, plus gaze for scan and read
    const happy = pose === "thumbsUp" || (controls?.current?.happyUntil ?? 0) > t;
    const blinking = (t + seed * 1.7) % 3.8 > 3.66;
    const openT = sleep || happy ? 0.04 : blinking ? 0.08 : 1;
    s.open = damp(s.open, openT, blinking ? 30 : 12, d);
    s.arc = damp(s.arc, sleep || happy ? 1 : 0, 12, d);
    s.eyeX = damp(
      s.eyeX,
      pose === "scan"
        ? Math.sin(t * 1.5) * 0.05
        : pose === "read"
          ? (((t * 0.7) % 1) - 0.5) * 0.06
          : 0,
      8,
      d,
    );
    s.eyeY = damp(s.eyeY, pose === "read" ? -0.045 : 0, EASE, d);
    s.eyeTilt = damp(s.eyeTilt, pose === "confused" ? 1 : 0, EASE, d);
    eyes.current.forEach((g, i) => {
      if (!g) return;
      const sign = i === 0 ? -1 : 1;
      g.position.x = sign * EYE_X + s.eyeX;
      g.position.y = EYE_Y + s.eyeY + (i === 1 ? s.eyeTilt * 0.035 : 0);
      g.rotation.z = s.eyeTilt * (i === 0 ? 0.35 : -0.25);
      const open = g.getObjectByName("open");
      const arc = g.getObjectByName("arc");
      if (open) {
        open.scale.y = Math.max(s.open, 0.001);
        open.visible = s.open > 0.06;
      }
      if (arc) {
        arc.scale.setScalar(Math.max(s.arc, 0.001));
        arc.visible = s.arc > 0.05;
        arc.rotation.z = sleep ? Math.PI : 0; // ⌣ asleep, ∩ happy
      }
    });
    if (mouth.current) {
      s.mouthW = damp(s.mouthW, happy ? 1.5 : sleep ? 0.6 : 1, EASE, d);
      s.mouthR = damp(s.mouthR, pose === "confused" ? 0.28 : 0, EASE, d);
      mouth.current.scale.x = s.mouthW;
      mouth.current.rotation.z = s.mouthR;
    }

    // the two seam lights glow softly
    M.glow.emissiveIntensity = 0.75 + 0.25 * Math.sin(t * 2);
  });

  return (
    <group ref={root} position={position ?? [0, 0, 0]} scale={size}>
      <mesh ref={shadow} material={M.shadow} position={[0, -0.9, 0]} rotation-x={-1.2}>
        <circleGeometry args={[0.5, 24]} />
      </mesh>
      <group ref={float}>
        <group ref={look}>
          <mesh geometry={geo} material={M.body} />
          <mesh geometry={bandGeometry()} material={M.band} />

          {/* face: two tall eyes, a short dash */}
          <Eye x={-EYE_X} refs={(g) => void (eyes.current[0] = g)} />
          <Eye x={EYE_X} refs={(g) => void (eyes.current[1] = g)} />
          <mesh ref={mouth} material={M.brun} position={[0, -0.035, 0.502]}>
            <boxGeometry args={[0.085, 0.018, 0.02]} />
          </mesh>
          <object3D ref={faceRef ?? null} position={[0, EYE_Y, 0.52]} />

          {/* small square marks: front top-left, front low-right, side low-back */}
          <mesh material={M.brun} position={[-0.38, 0.385, 0.502]}>
            <boxGeometry args={[0.04, 0.04, 0.02]} />
          </mesh>
          <mesh material={M.brun} position={[0.355, -0.17, 0.502]}>
            <boxGeometry args={[0.04, 0.04, 0.02]} />
          </mesh>
          <mesh material={M.brun} position={[0.502, -0.17, -0.385]}>
            <boxGeometry args={[0.02, 0.04, 0.04]} />
          </mesh>

          {/* seams (thin grey grooves) */}
          {/* the body / band line, all the way round */}
          {[1, -1].map((z) => (
            <mesh key={`z${z}`} material={M.seam} position={[0, BAND_TOP - 0.004, z * ON_BAND]}>
              <boxGeometry args={[1 - 2 * C, 0.008, 0.006]} />
            </mesh>
          ))}
          {[1, -1].map((x) => (
            <mesh key={`x${x}`} material={M.seam} position={[x * ON_BAND, BAND_TOP - 0.004, 0]}>
              <boxGeometry args={[0.006, 0.008, 1 - 2 * C]} />
            </mesh>
          ))}
          {/* two vertical panel lines on each side, carried on through the band */}
          {[1, -1].flatMap((x) =>
            SIDE_SEAMS_Z.map((z) => (
              <group key={`${x}${z}`}>
                <mesh material={M.seam} position={[x * 0.504, (0.4 + BAND_TOP) / 2, z]}>
                  <boxGeometry args={[0.006, 0.4 - BAND_TOP, 0.008]} />
                </mesh>
                <mesh material={M.seam} position={[x * ON_BAND, (BAND_TOP - 0.43) / 2, z]}>
                  <boxGeometry args={[0.006, 0.43 + BAND_TOP, 0.008]} />
                </mesh>
              </group>
            )),
          )}
          {/* the band is split in segments on the front */}
          {BAND_SEAMS_X.map((x) => (
            <mesh key={x} material={M.seam} position={[x, (BAND_TOP - 0.43) / 2, ON_BAND]}>
              <boxGeometry args={[0.008, 0.43 + BAND_TOP, 0.006]} />
            </mesh>
          ))}

          {/* two small orange lights at the top of the band, left of each segment line */}
          {BAND_SEAMS_X.map((x) => (
            <mesh key={x} material={M.glow} position={[x - 0.055, BAND_TOP - 0.004, ON_BAND + 0.002]}>
              <boxGeometry args={[0.07, 0.018, 0.012]} />
            </mesh>
          ))}

          {/* side dial: thick black rim, white faceted face standing proud */}
          <group position={[0.5, 0.05, 0.02]} rotation-z={-Math.PI / 2}>
            <mesh material={M.brun} position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.215, 0.215, 0.06, 10]} />
            </mesh>
            <mesh material={M.dial} position={[0, 0.075, 0]}>
              <cylinderGeometry args={[0.15, 0.185, 0.05, 10]} />
            </mesh>
            <mesh material={M.dial} position={[0, 0.105, 0]}>
              <cylinderGeometry args={[0.12, 0.15, 0.014, 10]} />
            </mesh>
          </group>

          {/* arms (only when a pose needs them) */}
          <Arm side={1} mode={hand} />

          {/* accessories and pose props */}
          <Fade on={acc === "eclaireur"}>
            <RadarDish />
          </Fade>
          <Fade on={acc === "lecteur"}>
            <Glasses />
            <DocBeside />
          </Fade>
          <Fade on={acc === "juge" || pose === "judge"}>
            <GreenCheck />
          </Fade>
          <Fade on={acc === "redacteur" || pose === "write"}>
            <WritingSheet />
          </Fade>
          <Fade on={acc === "greffier"}>
            <SealedFolder />
          </Fade>
          <Fade on={acc === "analyste"}>
            <BarCharts />
          </Fade>
          <Fade on={acc === "vigie"}>
            <LighthouseLamp />
            <Bell />
          </Fade>
          <Fade on={pose === "scan"}>
            <ScanBeam />
          </Fade>
          <Fade on={pose === "read"}>
            <DocInFront />
          </Fade>
        </group>
      </group>
    </group>
  );
}
