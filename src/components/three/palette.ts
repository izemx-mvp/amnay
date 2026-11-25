/**
 * Charter colours used by the 3D scenes. WebGL cannot read CSS variables, so
 * these mirror the tokens in src/styles.css exactly; change them together.
 */
export const PALETTE = {
  /* Keys kept from charter v1 so scene code stays unchanged; values are charter v2. */
  /** --primary (light) · bleu franc */
  cuivre: "#2c5697",
  /** --primary (.theme-dark) · bleu clair */
  cuivreClair: "#95bcff",
  /** --foreground (light) · bleu marine */
  brun: "#00263e",
  /** --background (light) · gris bleuté */
  ivoire: "#f3f6fa",
  /** --secondary (light) · bleu brume */
  sable: "#e5edf7",
  /** --border-strong (light) · field borders */
  ligne: "#75849a",
  /** --success (light) · eligible */
  succes: "#26634a",
} as const;

/**
 * The bot itself, matching the reference render (Nov 2026): pure white body,
 * light-blue bottom band (charte v2; was peach), near-black eyes / marks / dial rim, white faceted dial,
 * thin grey panel seams, two bleu clair lights. Not charter tokens: the mascot's
 * own colours, kept in one place.
 */
export const BOT_BODY: string = "#ffffff";
export const BOT_BAND = "#c5d7f2"; /* light blue band (charte v2) */
export const BOT_INK = "#141414";
export const BOT_SEAM = "#8d8782";
export const BOT_DIAL = "#ffffff";
export const BOT_LIGHT = "#95bcff"; /* bleu clair status lights */

/** Contact shadow tint. Not a brand colour: a neutral darkening under the bot. */
export const SHADOW = "#000000";
