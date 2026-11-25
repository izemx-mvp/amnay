import type { BotPose } from "@/components/three/AmnayBot";
import { founders } from "@/config/site";

/**
 * The guide bot that travels down the page with the visitor. Each page section
 * wrapped in <GuideStop id="…"> gets a pose, a corner and one short line.
 * Sections without a stop (hero, footer) and stops marked `hidden` send the
 * guide away. Edit the lines here; add a stop by wrapping a section.
 */
export type GuideStopContent = {
  say: string;
  pose: BotPose;
  side: "left" | "right";
  hidden?: boolean;
};

export const guideCopy = {
  hide: "Masquer le guide",
  next: "Section suivante",
  /** Said when it dozes off after a long pause, and when the visitor comes back. */
  asleep: "Zzz… je veille quand même.",
  awake: "Me revoilà ! On continue ?",
};

export const guideStops: Record<string, GuideStopContent> = {
  /* ── home ── */
  probleme: {
    say: "212 pages pour un seul dossier ? Laissez-moi faire.",
    pose: "confused",
    side: "left",
  },
  etapes: {
    say: "Chaque matin je veille, puis je lis les dossiers qui comptent.",
    pose: "scan",
    side: "right",
  },
  preuves: {
    say: "Chaque réponse cite le fichier et la page. Vérifiez !",
    pose: "read",
    side: "left",
  },
  // the agents section already shows the 7 agents: the guide steps aside
  agents: { say: "", pose: "idle", side: "right", hidden: true },
  segments: {
    say: "Bureau d'études ou société de services ? J'ai une page pour vous.",
    pose: "wave",
    side: "right",
  },
  calcul: {
    say: "Bougez le curseur : le calcul parle de lui-même.",
    pose: "judge",
    side: "left",
  },
  tarifs: {
    say: "Essai gratuit 14 jours, sans carte bancaire.",
    pose: "thumbsUp",
    side: "right",
  },
  fondateurs: {
    say: `Encore ${founders.placesLeft} places Fondateurs à −30 %.`,
    pose: "wave",
    side: "left",
  },
  faq: {
    say: "Une hésitation ? Les réponses sont juste ici.",
    pose: "confused",
    side: "left",
  },
  cta: {
    say: "On commence ? Votre première veille en 10 minutes.",
    pose: "wave",
    side: "right",
  },

  /* ── /fonctionnalites ── */
  "f-parcours": {
    say: "Quatre étapes. Je fais le travail, vous gardez la décision.",
    pose: "wave",
    side: "right",
  },
  inscription: {
    say: "Dix minutes pour me présenter votre entreprise, et je me mets au travail.",
    pose: "wave",
    side: "left",
  },
  "daily-brief": {
    say: "Chaque matin, votre brief est prêt avant votre café.",
    pose: "thumbsUp",
    side: "right",
  },
  veille: {
    say: "Refusez un appel d'offres : j'apprends, et le tri s'affine.",
    pose: "scan",
    side: "left",
  },
  "fiche-ao": {
    say: "Huit onglets, et chaque ligne renvoie à sa page.",
    pose: "read",
    side: "right",
  },
  "regle-analyse": {
    say: "C'est vous qui fixez le seuil. Je ne dépense rien sans votre règle.",
    pose: "judge",
    side: "left",
  },
  memoire: {
    say: "J'écris dans votre style. Vous validez chaque section.",
    pose: "write",
    side: "right",
  },
  bibliotheque: {
    say: "Une attestation va expirer ? Je vous préviens 30 jours avant.",
    pose: "thumbsUp",
    side: "left",
  },
  pipeline: {
    say: "Rectificatif, report de date : je surveille tout, jusqu'au résultat.",
    pose: "scan",
    side: "right",
  },
  intelligence: {
    say: "Qui gagne, chez quel acheteur, à quel prix : je lis aussi les résultats.",
    pose: "judge",
    side: "left",
  },
  "f-differences": {
    say: "Huit choses que les autres ne font pas. Comptez-les !",
    pose: "wave",
    side: "right",
  },

  /* ── /entreprise ── */
  "e-comparaison": {
    say: "Même produit, mêmes agents. Seule l'adresse change : chez vous.",
    pose: "scan",
    side: "right",
  },
  "e-modes": {
    say: "Choisissez un mode, je vous montre ce qui entre et ce qui ne sort jamais.",
    pose: "read",
    side: "right",
  },
  "e-prix": {
    say: "Deux façons de régler, un seul prix. Pas de surprise en fin d'année.",
    pose: "thumbsUp",
    side: "left",
  },
  "e-pourquoi": {
    say: "Moins cher qu'un recrutement, et je lis tous les dossiers, même la nuit.",
    pose: "judge",
    side: "right",
  },
  "e-contact": {
    say: "Laissez vos coordonnées, un responsable Entreprise vous rappelle.",
    pose: "wave",
    side: "left",
  },

  /* ── segment pages (/bureaux-etudes, /societes-de-services) ── */
  "s-douleurs": {
    say: "Je connais ces piles de dossiers. Regardez ce que j'en fais.",
    pose: "confused",
    side: "right",
  },
  "s-reponses": {
    say: "Faites défiler : je détecte, je lis, je juge, je rédige.",
    pose: "scan",
    side: "left",
  },
  "s-preuves": {
    say: "Tout ce que j'affirme renvoie à la page du document.",
    pose: "read",
    side: "right",
  },
  "s-memoire": {
    say: "J'apprends votre style dans vos mémoires gagnés.",
    pose: "write",
    side: "left",
  },
  "s-calcul": {
    say: "Bougez le curseur, le calcul se fait tout seul.",
    pose: "judge",
    side: "right",
  },
  "s-formule": {
    say: "Celle-ci vous ira comme un gant.",
    pose: "thumbsUp",
    side: "left",
  },
  "s-faq": { say: "Une question ? La réponse est sûrement ici.", pose: "idle", side: "left" },
  "s-cta": { say: "Quatorze jours pour me tester, sans carte bancaire.", pose: "wave", side: "right" },

  /* ── /tarifs ── */
  "t-formules": { say: "Basculez en annuel : deux mois offerts.", pose: "thumbsUp", side: "right" },
  "t-credits": { say: "Un crédit, un dirham. Je vous dis toujours le prix avant.", pose: "read", side: "left" },
  "t-simulateur": { say: "Dites-moi votre rythme, je vous dis la formule.", pose: "judge", side: "right" },
  "t-calcul": { say: "Bougez le curseur, le calcul se fait tout seul.", pose: "judge", side: "left" },
  "t-packs": { say: "Plus le pack est gros, plus le crédit est léger.", pose: "scan", side: "right" },
  "t-essai": { say: "Quatorze jours pour me juger sur un vrai dossier.", pose: "wave", side: "left" },
  "t-paiement": { say: "Virement ou carte, comme vous préférez.", pose: "thumbsUp", side: "right" },
  "t-fondateurs": { say: "Cinquante places seulement. Je garde la vôtre ?", pose: "wave", side: "left" },
  "t-faq": { say: "Les questions qu'on nous pose le plus.", pose: "idle", side: "left" },
  "t-cta": { say: "Prêt ? Je commence dès votre inscription.", pose: "wave", side: "right" },

  /* ── /offre-fondateurs ── */
  "o-pass": { say: "Voici votre pass. Le compte à rebours tourne.", pose: "wave", side: "left" },
  "o-places": { say: "La place qui clignote ? C'est la vôtre si vous la voulez.", pose: "scan", side: "right" },
  "o-conditions": { say: "Regardez la balance : elle penche de votre côté.", pose: "judge", side: "left" },
  "o-prix": { say: "Trente pour cent en moins, bloqués deux ans.", pose: "thumbsUp", side: "right" },
  "o-etapes": { say: "Démo, virement, activation. Rien de caché.", pose: "read", side: "left" },
  "o-faq": { say: "Les questions qu'on nous pose sur l'offre.", pose: "idle", side: "left" },
  "o-cta": { say: "On réserve votre place ensemble ?", pose: "wave", side: "right" },

  /* ── /faq ── */
  "q-explorer": { say: "Tapez un mot, je trouve la réponse. Raccourci : la touche /.", pose: "scan", side: "right" },
  "q-cta": { say: "Pas trouvé ? Posez-la en démo, je serai là.", pose: "wave", side: "left" },

  /* ── /demo, /webinaire (single-section pages, one stop each) ── */
  "d-demo": { say: "Trente minutes, un vrai dossier de votre secteur. Je serai là.", pose: "wave", side: "left" },
  "w-webinaire": { say: "On s'inscrit ? Je vous enverrai le rappel.", pose: "wave", side: "left" },

  /* ── /blog ── */
  "b-articles": { say: "Chaque semaine, je décortique un vrai appel d'offres.", pose: "read", side: "right" },
  "b-cta": { say: "Envie que je lise les vôtres ?", pose: "wave", side: "left" },
  "a-fiche": { say: "La fiche que je prépare pour chaque dossier.", pose: "read", side: "left" },

  /* ── legal pages ── */
  "l-texte": { say: "La lecture juridique, c'est mon quotidien. Bonne lecture !", pose: "read", side: "right" },
};
