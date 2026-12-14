import { bureauxEtudes } from "./bureaux-etudes";
import { fournisseursDistributeurs } from "./fournisseurs-distributeurs";
import { societesDeServices } from "./societes-de-services";
import { travauxBtp } from "./travaux-btp";
import type { Segment } from "./types";

export type * from "./types";

/** Adding an entry here creates a new page at /{slug} (see ./types.ts). */
export const segments: Segment[] = [
  bureauxEtudes,
  societesDeServices,
  fournisseursDistributeurs,
  travauxBtp,
];

/** Copy of the shared frame around the signature sections. */
export const segmentPageCopy = {
  planLabel: "Formule conseillée",
  planTitle: "La formule qui vous correspond",
  planHighlight: ["vous", "correspond"],
  planPerMonth: "/mois en annuel",
  planTicket: "Formule conseillée",
  faqLabel: "Questions",
  faqTitle: "Vos questions",
  faqHighlight: ["questions"],
  marqueeLabel: "Métiers couverts",
};

export function getSegment(slug: string) {
  return segments.find((s) => s.slug === slug);
}
