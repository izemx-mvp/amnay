import * as THREE from "three";
import { BOT_BAND, BOT_BODY, BOT_DIAL, BOT_INK, BOT_LIGHT, BOT_SEAM, PALETTE, SHADOW } from "./palette";

/**
 * Shared, low-poly materials for the bot and its props (matte, like fired clay;
 * flat shading). Created once on first use and reused by every bot instance.
 */
export type BotMaterials = ReturnType<typeof create>;
let cache: BotMaterials | null = null;

/** Body tone for the side and top faces (same white; the lights do the shading). */
export const bodyLight = () => new THREE.Color(BOT_BODY);

/**
 * The scene lights are warm (ivory key, cuivre bounce). A faint neutral
 * emissive keeps the bot's white reading white, as in the reference render.
 */
const NEUTRAL_LIFT = { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.14 };

function matte(color: string | THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0,
    flatShading: true,
    ...extra,
  });
}

function create() {
  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    if (g) {
      const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(255,255,255,0.45)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  })();

  return {
    /** Body: vertex colours carry the front / lighter side-and-top split. */
    body: matte("#ffffff", { vertexColors: true, roughness: 0.75, ...NEUTRAL_LIFT }),
    limb: matte(bodyLight(), { ...NEUTRAL_LIFT }),
    /** Eyes, mouth, seams, corner marks and dial ring (near-black). */
    brun: matte(BOT_INK, { roughness: 0.6 }),
    /** Bottom band of the body. */
    band: matte(BOT_BAND, { emissive: new THREE.Color(BOT_BAND), emissiveIntensity: 0.12 }),
    /** Thin panel seams (grey grooves, not black). */
    seam: matte(BOT_SEAM, { roughness: 0.9 }),
    dial: matte(BOT_DIAL, { roughness: 0.7, ...NEUTRAL_LIFT }),
    /** The two small lights on the bottom seam (soft glow, pulsed by the bot). */
    glow: matte(BOT_LIGHT, {
      emissive: new THREE.Color(BOT_LIGHT),
      emissiveIntensity: 0.9,
    }),
    paper: matte(PALETTE.ivoire, { roughness: 0.95 }),
    ink: new THREE.MeshBasicMaterial({ color: PALETTE.ligne }),
    sable: matte(PALETTE.sable),
    cuivre: matte(PALETTE.cuivre),
    succes: matte(PALETTE.succes, {
      emissive: new THREE.Color(PALETTE.succes),
      emissiveIntensity: 0.35,
    }),
    /** Light beams and cones: additive, soft, no depth write. */
    beam: new THREE.MeshBasicMaterial({
      color: PALETTE.cuivreClair,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    shadow: new THREE.MeshBasicMaterial({
      color: SHADOW,
      map: shadowTex,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  };
}

export function botMaterials(): BotMaterials {
  cache ??= create();
  return cache;
}
