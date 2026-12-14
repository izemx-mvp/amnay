import type { AgentKey } from "@/config/images";
import type { PlanId } from "@/config/site";
import type { TenderRow } from "../product";

/**
 * Segment landing pages (ad traffic). Each entry of `segments` becomes a page
 * at /{slug}, rendered by <SegmentPage />: a shared frame (hero, plan, FAQ,
 * CTA) around the segment's own "signature" sections, listed in `sections`.
 * Every figure in a section is illustrative and shown with the sample tag.
 */

/** Section title block (the index is numbered by the page). */
export type SectionCopy = {
  label: string;
  title: string;
  highlight: string[];
  lead?: string;
};

/* ───────────────────────── Bureaux d'études ───────────────────────── */

export type ScoringGridSection = {
  key: "grille";
  heading: SectionCopy;
  file: string;
  totalLabel: string;
  hint: string;
  labels: { asks: string; source: string; answer: string; points: string };
  criteria: { name: string; weight: number; asks: string; page: number; answer: string }[];
};

export type TeamMatrixSection = {
  key: "profils";
  heading: SectionCopy;
  requiredLabel: string;
  teamLabel: string;
  missingLabel: string;
  summary: string;
  required: { id: string; role: string; count: number; page: number }[];
  team: { cv: string; detail: string; match: string }[];
};

export type PlanningSection = {
  key: "planning";
  heading: SectionCopy;
  frameTitle: string;
  durationNote: string;
  weekPrefix: string;
  weeks: number;
  phases: { name: string; start: number; end: number; milestone?: boolean }[];
};

export type MemoSection = {
  key: "memoire";
  heading: SectionCopy;
  source: string;
  wonLabel: string;
  outlineLabel: string;
  agent: string;
  outline: string[];
  section: string;
  text: string;
};

/* ───────────────────────── Sociétés de services ───────────────────────── */

export type FunnelSection = {
  key: "entonnoir";
  heading: SectionCopy;
  switchLabel: string;
  stages: string[];
  services: { name: string; counts: number[] }[];
};

export type PriceContextSection = {
  key: "prix-contexte";
  heading: SectionCopy;
  lot: string;
  unit: string;
  yourPriceLabel: string;
  legend: { range: string; median: string; yours: string };
  verdicts: { below: string; low: string; high: string; above: string };
  years: { year: string; min: number; median: number; max: number }[];
  price: { min: number; max: number; step: number; default: number };
};

export type VaultSection = {
  key: "coffre-fort";
  heading: SectionCopy;
  todayLabel: string;
  horizonLabel: string;
  horizonDays: number;
  reminderDays: number;
  labels: {
    expiresIn: string;
    reminderSent: string;
    reminderPlanned: string;
    renew: string;
    ok: string;
  };
  docs: { name: string; short: string; days: number; startDays?: number }[];
};

export type ComparatorSection = { key: "comparateur"; heading: SectionCopy };

/* ───────────────────────── Fournisseurs et distributeurs ───────────────────────── */

export type BordereauSection = {
  key: "bordereau";
  heading: SectionCopy;
  file: string;
  columns: { designation: string; qty: string; spec: string; check: string };
  labels: { ok: string; gap: string; summary: string; page: string; sheet: string };
  rows: {
    designation: string;
    qty: number;
    spec: string;
    ok: boolean;
    detail: string;
    page: number;
  }[];
};

export type CatalogueSection = {
  key: "catalogue";
  heading: SectionCopy;
  familiesLabel: string;
  tendersLabel: string;
  allLabel: string;
  families: { id: string; name: string }[];
  tenders: (TenderRow & { family: string })[];
};

export type ArticlePricesSection = {
  key: "prix-articles";
  heading: SectionCopy;
  unit: string;
  labels: {
    range: string;
    median: string;
    yours: string;
    qty: string;
    total: string;
    estimated: string;
    verdict: string;
  };
  articles: {
    name: string;
    qty: number;
    low: number;
    median: number;
    high: number;
    yours: number;
  }[];
};

/* ───────────────────────── Travaux et BTP ───────────────────────── */

export type EliminatingSection = {
  key: "pieces";
  heading: SectionCopy;
  file: string;
  toggle: { without: string; with: string };
  verdicts: { rejected: string; rejectedNote: string; complete: string; completeNote: string };
  pageLabel: string;
  items: { name: string; detail: string; page: number; missedWithout?: boolean }[];
};

export type CalendarSection = {
  key: "calendrier";
  heading: SectionCopy;
  tender: string;
  span: number;
  labels: { mandatory: string; reminder: string };
  events: { day: number; date: string; label: string; mandatory?: boolean }[];
  reminders: { day: number; date: string; label: string; target: string }[];
};

export type GuaranteesSection = {
  key: "cautions";
  heading: SectionCopy;
  line: number;
  labels: {
    line: string;
    committed: string;
    available: string;
    release: string;
    next: string;
    fits: string;
    exceeds: string;
  };
  tenders: { ref: string; title: string; amount: number; release: string }[];
  next: { min: number; max: number; step: number; default: number };
};

export type CpsSection = {
  key: "cps";
  heading: SectionCopy;
  file: string;
  pages: number;
  pageLabel: string;
  itemsLabel: string;
  items: { label: string; value: string; page: number; quote: string }[];
};

export type SegmentSection =
  | ScoringGridSection
  | TeamMatrixSection
  | PlanningSection
  | MemoSection
  | FunnelSection
  | PriceContextSection
  | VaultSection
  | ComparatorSection
  | BordereauSection
  | CatalogueSection
  | ArticlePricesSection
  | EliminatingSection
  | CalendarSection
  | GuaranteesSection
  | CpsSection;

export type SegmentSectionKey = SegmentSection["key"];

export type Segment = {
  slug: string;
  /** Menu / tile name. */
  name: string;
  /** One-line description for the home tiles. */
  tagline: string;
  /** Professions listed in the marquee. */
  trades: string[];
  /** Agent shown beside the hero window and the closing band. */
  agent: AgentKey;
  /** Short caption under that agent. */
  agentLine: string;
  hero: {
    badge: string;
    title: string;
    titleHighlight: string[];
    subtitle: string;
    windowTitle: string;
    rows: TenderRow[];
    statusLines: string[];
    sequence: {
      readerFile: string;
      readerPages: number;
      readerStopPage: number;
      score: number;
      facts: string[];
    };
  };
  /** The field's own sections, between the hero and the recommended plan. */
  sections: SegmentSection[];
  recommendedPlans: PlanId[];
  planReason: string;
  faqIds: string[];
  closing: { title: string; highlight: string[] };
};
