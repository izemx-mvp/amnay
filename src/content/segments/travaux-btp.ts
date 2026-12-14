import type { Segment } from "./types";

export const travauxBtp: Segment = {
  slug: "travaux-btp",
  name: "Travaux et BTP",
  tagline: "Bâtiment, voirie, assainissement, électricité, plomberie, aménagement, génie civil.",
  trades: [
    "Bâtiment",
    "Voirie",
    "Assainissement",
    "Génie civil",
    "Électricité",
    "Plomberie",
    "Aménagement",
    "Second œuvre",
  ],
  agent: "vigie",
  agentLine: "Vigie rappelle visites des lieux et échéances",
  hero: {
    badge: "Entreprises de travaux · BTP · génie civil",
    title: "Ne perdez plus un marché pour une pièce manquante.",
    titleHighlight: ["pièce", "manquante."],
    subtitle:
      "Amnay repère les marchés de travaux de vos catégories, lit le CPS, vérifie vos qualifications et vos cautions, rappelle les visites des lieux et prépare un dossier complet.",
    windowTitle: "app.amnay — Veille · Travaux",
    rows: [
      {
        score: 91,
        ref: "07/2026/TRV",
        title: "Construction d'un centre de santé",
        buyer: "Établissement public",
        deadlineDays: 28,
      },
      {
        score: 84,
        ref: "16/2026/VOI",
        title: "Aménagement de voirie urbaine",
        buyer: "Collectivité territoriale",
        deadlineDays: 21,
      },
      {
        score: 77,
        ref: "29/2026/ASS",
        title: "Réseau d'assainissement liquide",
        buyer: "Agence régionale",
        deadlineDays: 15,
      },
      {
        score: 70,
        ref: "12/2026/REH",
        title: "Réhabilitation d'un établissement scolaire",
        buyer: "Direction provinciale",
        deadlineDays: 9,
      },
      {
        score: 62,
        ref: "33/2026/ELE",
        title: "Travaux d'électrification",
        buyer: "Direction régionale",
        deadlineDays: 5,
      },
    ],
    statusLines: [
      "Lecteur lit le CPS… article 8, qualification exigée",
      "Juge vérifie la qualification et la classe…",
      "Vigie rappelle la visite des lieux… dans 3 jours",
      "Greffier vérifie la caution provisoire…",
    ],
    sequence: {
      readerFile: "CPS_07_2026_TRV.pdf",
      readerPages: 176,
      readerStopPage: 41,
      score: 91,
      facts: ["Qualification classe 3", "Visite obligatoire", "J-28"],
    },
  },
  sections: [
    {
      key: "pieces",
      heading: {
        label: "Pièces éliminatoires",
        title: "Les pièces qui éliminent",
        highlight: ["éliminent"],
        lead: "Sur un marché de travaux, une seule pièce manquante écarte le dossier, quelle que soit l'offre. Comparez un dossier préparé à la main et le même dossier vérifié par Amnay.",
      },
      file: "CPS_07_2026_TRV.pdf",
      toggle: { without: "Sans Amnay", with: "Avec Amnay" },
      verdicts: {
        rejected: "Dossier écarté",
        rejectedNote: "Attestation de visite des lieux manquante : pièce éliminatoire.",
        complete: "Dossier complet",
        completeNote: "Toutes les pièces éliminatoires sont vérifiées avant le dépôt.",
      },
      pageLabel: "CPS p. {n}",
      items: [
        {
          name: "Certificat de qualification et de classification",
          detail: "Secteur A, classe 3 minimum",
          page: 14,
        },
        { name: "Caution provisoire", detail: "50 000 MAD, valable 120 jours", page: 7 },
        { name: "Attestation fiscale", detail: "Datée de moins d'un an", page: 8 },
        { name: "Attestation CNSS", detail: "Datée de moins d'un an", page: 8 },
        {
          name: "Attestation de visite des lieux",
          detail: "Visite obligatoire, attestation signée par le maître d'ouvrage",
          page: 9,
          missedWithout: true,
        },
        {
          name: "Références de travaux similaires",
          detail: "2 attestations de bonne exécution sur les 5 dernières années",
          page: 10,
        },
      ],
    },
    {
      key: "calendrier",
      heading: {
        label: "Calendrier",
        title: "Le calendrier du marché",
        highlight: ["calendrier"],
        lead: "Les dates clés d'un marché de travaux, lues dans l'avis et le CPS. Amnay vous les rappelle à J-7, J-3 et la veille, et ne laisse pas passer la visite obligatoire.",
      },
      tender: "07/2026/TRV · Construction d'un centre de santé",
      span: 35,
      labels: { mandatory: "Obligatoire", reminder: "Rappels Amnay" },
      events: [
        { day: 0, date: "2 mars", label: "Publication de l'avis" },
        { day: 14, date: "16 mars", label: "Visite des lieux", mandatory: true },
        { day: 25, date: "27 mars", label: "Date limite des questions" },
        { day: 35, date: "6 avril, avant 10 h", label: "Dépôt des plis" },
        { day: 35, date: "6 avril, 10 h", label: "Ouverture des plis" },
      ],
      reminders: [
        { day: 7, date: "9 mars", label: "J-7", target: "Visite des lieux" },
        { day: 11, date: "13 mars", label: "J-3", target: "Visite des lieux" },
        { day: 13, date: "15 mars", label: "Veille", target: "Visite des lieux" },
        { day: 28, date: "30 mars", label: "J-7", target: "Dépôt des plis" },
        { day: 32, date: "3 avril", label: "J-3", target: "Dépôt des plis" },
        { day: 34, date: "5 avril", label: "Veille", target: "Dépôt des plis" },
      ],
    },
    {
      key: "cautions",
      heading: {
        label: "Cautions",
        title: "Vos cautions engagées",
        highlight: ["cautions"],
        lead: "Chaque dossier déposé immobilise une caution provisoire. Amnay additionne celles de vos AO en cours et leurs mainlevées prévues : vous connaissez votre ligne bancaire avant de vous engager.",
      },
      line: 250000,
      labels: {
        line: "Ligne de cautions bancaire",
        committed: "Engagé",
        available: "Disponible",
        release: "Mainlevée prévue",
        next: "Caution du prochain AO",
        fits: "Il restera {n} MAD sur votre ligne.",
        exceeds: "Dépasse votre ligne de {n} MAD : attendez une mainlevée ou augmentez la ligne.",
      },
      tenders: [
        {
          ref: "07/2026/TRV",
          title: "Construction d'un centre de santé",
          amount: 50000,
          release: "mai",
        },
        {
          ref: "16/2026/VOI",
          title: "Aménagement de voirie urbaine",
          amount: 30000,
          release: "juin",
        },
        {
          ref: "29/2026/ASS",
          title: "Réseau d'assainissement liquide",
          amount: 40000,
          release: "juin",
        },
        {
          ref: "12/2026/REH",
          title: "Réhabilitation d'un établissement scolaire",
          amount: 20000,
          release: "mai",
        },
        {
          ref: "33/2026/ELE",
          title: "Travaux d'électrification",
          amount: 15000,
          release: "juillet",
        },
      ],
      next: { min: 5000, max: 150000, step: 5000, default: 50000 },
    },
    {
      key: "cps",
      heading: {
        label: "Lecture du CPS",
        title: "Le CPS de 176 pages, lu",
        highlight: ["176", "pages,"],
        lead: "Chaque information extraite renvoie à sa page. Choisissez-en une : le document s'ouvre à l'endroit exact.",
      },
      file: "CPS_07_2026_TRV.pdf",
      pages: 176,
      pageLabel: "page {n} / {total}",
      itemsLabel: "Extrait par Lecteur",
      items: [
        {
          label: "Qualification exigée",
          value: "Secteur A, classe 3",
          page: 14,
          quote:
            "Les concurrents justifient du certificat de qualification et de classification, secteur A, classe 3 minimum.",
        },
        {
          label: "Caution provisoire",
          value: "50 000 MAD",
          page: 7,
          quote:
            "Le montant du cautionnement provisoire est fixé à cinquante mille dirhams (50 000 MAD).",
        },
        {
          label: "Visite des lieux",
          value: "Obligatoire",
          page: 9,
          quote:
            "Une visite des lieux obligatoire est organisée ; l'attestation de visite est jointe au dossier administratif.",
        },
        {
          label: "Délai d'exécution",
          value: "12 mois",
          page: 22,
          quote:
            "Le délai d'exécution des travaux est fixé à douze (12) mois à compter de l'ordre de service.",
        },
        {
          label: "Pénalités de retard",
          value: "1/1 000 par jour, plafond 10 %",
          page: 41,
          quote:
            "Tout retard donne lieu à une pénalité journalière de 1/1 000 du montant du marché, plafonnée à 10 %.",
        },
      ],
    },
  ],
  recommendedPlans: ["business"],
  planReason:
    "Business pour les gros dossiers : 15 membres, profils de veille illimités et le volume de crédits des marchés de travaux.",
  faqIds: ["ia-trompe", "arabe-scans", "donnees-sensibles", "cher"],
  closing: {
    title: "Votre prochain chantier commence par un dossier complet",
    highlight: ["dossier", "complet"],
  },
};
