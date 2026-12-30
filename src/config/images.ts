/**
 * Every illustration of the Amnay mascots, with intrinsic sizes (no layout shift)
 * and French alt text. Swap a file here and every page follows.
 *
 * Story: the man is the user (SME owner answering tenders); the white cube robot
 * is his Amnay agent doing the work.
 *
 * Charter v2 "Bleu franc & marine" art (Nov 2026):
 *   - agents/* and hero/* sit on deep navy close to `.theme-dark` → use them in
 *     dark sections (radial mask melts the edges).
 *   - bot/* and scenes/scene-fondateurs-pass sit on light blue-grey → light pages.
 *   - scenes/scene-probleme-dossiers is a navy night scene → rounded card anywhere.
 */
export const mascotsOnLight = true;

export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Looping animation of the same art, laid over the still (see LoopVideo). */
  video?: { src: string; className?: string };
};

const DIR = "/images";
const VIDEO_DIR = "/videos";

export const heroImages = {
  desktop: {
    src: `${DIR}/hero/hero-duo-desk.webp`,
    width: 1672,
    height: 941,
    alt: "Dirigeant détendu pendant que l'agent Amnay analyse les appels d'offres",
    video: { src: `${VIDEO_DIR}/amnay-hero-video.mp4` },
  },
  mobile: {
    src: `${DIR}/hero/hero-duo-desk-mobile.webp`,
    width: 900,
    height: 1000,
    alt: "Dirigeant détendu pendant que l'agent Amnay analyse les appels d'offres",
  },
} as const satisfies Record<string, ImageAsset>;

export const sceneImages = {
  probleme: {
    src: `${DIR}/scenes/scene-probleme-dossiers.webp`,
    width: 1679,
    height: 937,
    alt: "Dirigeant submergé par les dossiers d'appels d'offres",
    video: { src: `${VIDEO_DIR}/amnay-prblm-video.mp4` },
  },
  fondateurs: {
    src: `${DIR}/scenes/scene-fondateurs-pass.webp`,
    width: 1451,
    height: 1084,
    alt: "Dirigeant tenant son pass Fondateurs, l'agent Amnay souriant à ses côtés",
    // square clip over a 4:3 still: placed so the characters line up, edges softened
    video: {
      src: `${VIDEO_DIR}/amnay-fondateur-offer-video.mp4`,
      className: "-top-[2%] left-[13%] h-[97%] w-[72.5%] mask-video-soft",
    },
  },
} as const satisfies Record<string, ImageAsset>;

export type BotPose = "salut" | "pouce" | "perdu" | "dort" | "cookie";

const BOT_ALTS: Record<BotPose, string> = {
  salut: "L'agent Amnay fait un signe de la main",
  pouce: "L'agent Amnay lève le pouce",
  perdu: "L'agent Amnay, perdu, cherche son chemin",
  dort: "L'agent Amnay fait une petite sieste",
  cookie: "L'agent Amnay tient un cookie",
};

export const botImages = Object.fromEntries(
  (Object.keys(BOT_ALTS) as BotPose[]).map((pose) => [
    pose,
    { src: `${DIR}/bot/bot-${pose}.webp`, width: 800, height: 800, alt: BOT_ALTS[pose] },
  ]),
) as Record<BotPose, ImageAsset>;

/** "Fonctionnement" section: the bot waving. The still is the clip's first frame. */
export const fonctionnementImage: ImageAsset & { video: { src: string } } = {
  src: `${DIR}/bot/bot-salut-video.webp`,
  width: 700,
  height: 700,
  alt: BOT_ALTS.salut,
  video: { src: `${VIDEO_DIR}/amnay-fonctonnement-hi-video.mp4` },
};

export type AgentKey =
  "eclaireur" | "lecteur" | "juge" | "redacteur" | "greffier" | "analyste" | "vigie";

const AGENT_ALTS: Record<AgentKey, string> = {
  eclaireur: "Agent Éclaireur d'Amnay avec une antenne parabolique qui scanne le portail",
  lecteur: "Agent Lecteur d'Amnay avec des lunettes, lisant un dossier",
  juge: "Agent Juge d'Amnay avec un marteau et une coche verte",
  redacteur: "Agent Rédacteur d'Amnay écrivant avec un stylo lumineux",
  greffier: "Agent Greffier d'Amnay avec un dossier scellé et un tampon « validé »",
  analyste: "Agent Analyste d'Amnay avec une loupe, entouré de graphiques",
  vigie: "Agent Vigie d'Amnay avec un phare et une cloche d'alerte",
};

const AGENT_VIDEOS: Record<AgentKey, string> = {
  eclaireur: "amnay-eclaireur-video.mp4",
  lecteur: "amnay-lecteur-video.mp4",
  juge: "amnay-juge-video.mp4",
  redacteur: "amnay-redacteur-video.mp4",
  greffier: "amnay-greffier-video.mp4",
  analyste: "amnay-analyst-video.mp4",
  vigie: "amnay-vigie-video.mp4",
};

/** "Éclaireur" → "eclaireur": agent names map to keys by stripping accents. */
export function agentKey(name: string): AgentKey | undefined {
  const key = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
  return key in AGENT_ALTS ? (key as AgentKey) : undefined;
}

/** Image of an agent, resolved from its key (or its display name). */
export function agentImage(keyOrName: string): ImageAsset | undefined {
  const key = agentKey(keyOrName);
  if (!key) return undefined;
  return {
    src: `${DIR}/agents/agent-${key}.webp`,
    width: 900,
    height: 900,
    alt: AGENT_ALTS[key],
    video: { src: `${VIDEO_DIR}/${AGENT_VIDEOS[key]}` },
  };
}
