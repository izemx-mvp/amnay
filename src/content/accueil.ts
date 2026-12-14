import { cta, trialMicrocopy } from "./common";
import { routes } from "./navigation";
import { agents, steps, tenderRows } from "./product";

/**
 * "/" v3 — the rebuilt home page (CEO review, Nov 2026).
 * One idea per screen, the product on screen, no decorative labels.
 * Every figure below already exists elsewhere on the site (sample data is labelled).
 */

export const accueilMeta = { title: "Amnay — Amnay lit les marchés publics pour vous" };

export const heroV3 = {
  title: "Amnay lit les marchés publics pour vous.",
  subtitle:
    "Chaque matin, Amnay repère sur le portail marocain les appels d'offres faits pour votre entreprise, lit le dossier à votre place, vous dit si vous pouvez gagner et rédige votre mémoire technique.",
  primaryCta: cta.trialLong,
  secondaryCta: cta.demo,
  microcopy: trialMicrocopy,
  demo: {
    tab: "Veille du jour",
    sample: "Données d'exemple",
    rows: tenderRows.slice(0, 4),
    readerFile: "CPS.pdf",
    readerPages: 212,
    readingLabel: "Lecture du dossier",
    facts: steps.screens.read.facts,
    verdict: "Go",
    verdictNote: "Éligible · 14 critères vérifiés",
    score: 92,
  },
};

export const problemV3 = {
  title: "Un dossier de 212 pages. Trois jours pour répondre. Personne pour le lire.",
  body: "Des dizaines d'avis sont publiés chaque jour. Les dossiers font 50 à 300 pages, souvent scannés, parfois en arabe. Une PME n'a pas ces heures, alors elle répond au hasard, ou pas du tout.",
  pains: [
    "Les bons appels d'offres passent inaperçus.",
    "Personne n'a le temps de lire le CPS en entier.",
    "Une attestation manquante vous écarte avant l'ouverture des plis.",
    "Chaque mémoire technique repart d'une page blanche.",
  ],
};

export const howV3 = {
  title: "De l'avis publié au mémoire prêt à relire",
  sub: "Vous gardez la décision et la signature. Amnay fait le reste.",
  steps: steps.items,
  screens: steps.screens,
  link: { label: "Voir toutes les fonctionnalités", href: routes.features },
};

export const agentsV3 = {
  title: "Sept agents. Chacun son métier.",
  sub: "Un dossier passe de l'un à l'autre, comme dans une équipe. Deux d'entre eux travaillent en continu, en parallèle.",
  list: agents.list,
  pipeline: agents.pipeline,
  link: { label: "Découvrir les 7 agents", href: routes.agents },
};

export const beforeAfterV3 = {
  title: "Le même dossier, deux soirées très différentes.",
  before: "Sans Amnay",
  after: "Avec Amnay",
  hint: "Glissez pour comparer",
  logLabel: "Journal d'exemple",
  logs: [
    { n: "42 s", text: "pour lire 212 pages, dont 3 scans" },
    { n: "1,8 s", text: "pour vérifier 14 critères d'éligibilité" },
    { n: "38 s", text: "pour rédiger une section du mémoire" },
  ],
};

export const pricingV3 = {
  title: "Un prix public, affiché.",
  sub: "Sans engagement. 2 mois offerts en annuel.",
  perMonth: "MAD HT / mois",
  credits: "crédits / mois",
  recommended: "Le plus choisi",
  link: { label: "Comparer les formules", href: routes.pricing },
};

export const faqV3 = {
  title: "Questions fréquentes",
  ids: ["maroc-business", "ia-trompe", "donnees-sensibles", "cher"],
  link: { label: "Toutes les questions", href: routes.faq },
};

export const finalV3 = {
  title: "Votre première veille en 10 minutes.",
  body: "Créez votre profil, Amnay vous envoie demain matin les appels d'offres qui vous correspondent.",
  primaryCta: cta.trialLong,
  secondaryCta: cta.demo,
  microcopy: trialMicrocopy,
};
