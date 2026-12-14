import type { SegmentSection } from "@/content/segments";

/** Props every signature section receives from <SegmentPage />. */
export type SectionProps<T> = { index: string; section: T };

export const ease = [0.22, 1, 0.36, 1] as const;

/** Guide-bot stop of a section (lines in src/content/guide.ts). */
export const guideIdOf = (section: SegmentSection) => `s-${section.key}`;

/** X domain of an article's price bar, shared by the chart and its HTML labels. */
export function articleDomain(low: number, high: number): [number, number] {
  const pad = (high - low) * 0.25;
  return [low - pad, high + pad];
}
