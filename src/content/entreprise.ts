import { billing, selfHosted } from "@/config/site";
import { frNumber } from "@/lib/format";

/** "/entreprise" — self-hosted offer. No trial CTA on this page. */

const mad = billing.currencyLabel;

export const enterpriseMeta = { title: "Entreprise auto-hébergé — Amnay" };

export const enterpriseHero = {
  label: "Entreprise / auto-hébergé",
  title: "Amnay sur vos serveurs, vos données chez vous",
  highlight: ["vos", "serveurs,"],
  lead: "Pour les groupes et organismes qui exigent que les dossiers, mémoires et pièces ne quittent jamais leur infrastructure. Même produit, même agents, installé chez vous.",
  cta: "Parler à un responsable Entreprise",
  ctaHref: "#contact",
  serverLabel: "srv-amnay-01 · votre datacenter",
  boundaryLabel: "Votre infrastructure",
  cloudLabel: "Service IZEMX",
  inboundLabel: "Dossiers publics lus",
  stayLabel: "Vos données restent ici",
  serverLines: [
    "amnay-app · en ligne",
    "amnay-agents · 7 / 7",
    "stockage · chiffré",
    "sauvegarde · 02:00",
  ],
};

export const comparison = {
  index: "01",
  label: "SaaS ou auto-hébergé",
  title: "Deux façons d'utiliser Amnay",
  highlight: ["Deux", "façons"],
  saas: "SaaS (Starter · Pro · Business)",
  self: "Entreprise auto-hébergé",
  saasShort: "SaaS",
  selfShort: "Auto-hébergé",
  rows: [
    {
      label: "Où tourne l'application",
      saas: "Sur les serveurs d'IZEMX",
      self: "Sur vos serveurs, installée par IZEMX",
    },
    {
      label: "Où sont vos données",
      saas: "Chez IZEMX, isolées par client et chiffrées",
      self: "Chez vous : décisions, mémoires, coffre-fort, bibliothèque",
    },
    {
      label: "Collecte et lecture des AO",
      saas: "Service IZEMX",
      self: "Toujours service IZEMX : les dossiers lus arrivent par une connexion sécurisée",
    },
    {
      label: "Mises à jour",
      saas: "Automatiques, continues",
      self: "Par IZEMX : version stable tous les six mois, script de mise à jour",
    },
    {
      label: "Qui gère l'IA",
      saas: "IZEMX, en crédits",
      self: "IZEMX, en crédits (mode Connecté) ; vos propres clés en option",
    },
    {
      label: "Prix",
      saas: "490 à 3 490 MAD / mois",
      self: `${frNumber(selfHosted.yearly)} ${mad}/an + ${frNumber(selfHosted.setup)} de mise en place, ou ${frNumber(selfHosted.monthly)} / mois sur ${selfHosted.months} mois`,
    },
    {
      label: "Membres, profils, stockage",
      saas: "Selon la formule",
      self: "Illimités, stockage sur vos serveurs",
    },
    {
      label: "Support",
      saas: "Selon la formule",
      self: "Dédié, avec engagement de service (SLA)",
    },
  ],
};

export const modes = {
  index: "02",
  label: "Modes",
  title: "Trois niveaux d'isolement",
  highlight: ["isolement"],
  items: [
    {
      id: "connecte",
      name: "Connecté",
      tag: "Recommandé",
      body: "Votre application appelle la passerelle IA d'IZEMX par une connexion sécurisée. Vous achetez des packs de crédits, une seule facture, zéro clé à gérer. Seuls les extraits nécessaires à une opération transitent, sans conservation.",
      level: 1,
      links: { amnay: "IA + dossiers lus", providers: null },
    },
    {
      id: "cles",
      name: "Clés propres",
      tag: "Option",
      body: "Vous saisissez vos propres clés (OpenAI, Anthropic, Google…) et payez directement les fournisseurs. Vous suivez quotas et changements de modèles ; IZEMX fournit la table de routage et le support. Réservé à l'offre Entreprise, sans réduction de licence.",
      level: 2,
      links: { amnay: "Dossiers lus", providers: "Vos clés IA" },
    },
    {
      id: "souverain",
      name: "Souverain",
      tag: "Sur devis",
      body: "Zéro donnée sortante pour l'IA : des modèles ouverts installés sur un serveur GPU chez vous. Matériel et installation chiffrés à part, pour les grands comptes qui l'exigent.",
      level: 3,
      links: { amnay: "Dossiers lus", providers: null },
    },
  ],
  levelLabel: "Isolement",
};

export const enterprisePricing = {
  index: "03",
  label: "Prix",
  title: "Un prix clair, deux façons de le régler",
  highlight: ["clair,"],
  optionA: {
    label: "Option 1 · annuel",
    amount: frNumber(selfHosted.yearly),
    unit: `${mad} / an`,
    extra: `+ ${frNumber(selfHosted.setup)} ${mad} de mise en place, une fois`,
    badge: "Le moins cher sur l'année",
  },
  optionB: {
    label: `Option 2 · ${selfHosted.months} mensualités`,
    amount: frNumber(selfHosted.monthly),
    unit: `${mad} / mois`,
    extra: `engagement ${selfHosted.months} mois · ${frNumber(selfHosted.monthly * selfHosted.months)} ${mad} sur l'année`,
  },
  or: "ou",
  note: "La licence couvre l'installation, les mises à jour, la collecte et la lecture permanentes des dossiers, le support dédié et le SLA. Les crédits IA s'achètent en packs (mode Connecté).",
};

export const whyPrice = {
  index: "04",
  label: "Pourquoi ce prix",
  title: `Pourquoi ${frNumber(selfHosted.yearly)} MAD`,
  highlight: [`${frNumber(selfHosted.yearly)}`, "MAD"],
  body: "La licence paie l'installation sur vos serveurs, les mises à jour, la collecte et la lecture permanentes des dossiers, le support dédié et le SLA. Comparé à un chargé d'appels d'offres, c'est lisible pour un DSI.",
  benchmarkLabel: "Un chargé d'AO, charges comprises",
  benchmark: selfHosted.benchmarkYearly,
  amnayLabel: "Amnay Entreprise",
  amnay: selfHosted.yearly,
  unit: `${mad} / an`,
  approx: "≈",
  savingLabel: "par an, par rapport à un chargé d'appels d'offres charges comprises",
};

export const contactSection = {
  id: "contact",
  index: "05",
  label: "Contact",
  title: "Parlons de votre infrastructure",
  highlight: ["infrastructure"],
  body: "Un responsable Entreprise vous rappelle pour cadrer l'hébergement, les modes et le calendrier d'installation.",
  points: ["Installation par IZEMX sur vos serveurs", "Support dédié et SLA", "Une seule facture IZEMX en mode Connecté"],
};
