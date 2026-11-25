import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { CtaBand } from "@/components/blocks/CtaBand";
import { FaqExplorer } from "@/components/blocks/FaqAccordion";
import { PageHero } from "@/components/blocks/PageHero";
import { GuideStop } from "@/components/layout/GuideBot";
import { botImages } from "@/config/images";
import { cta } from "@/content/common";
import { faqCategories, faqPage, objectionIds, type FaqItem } from "@/content/faq";
import { routes } from "@/content/navigation";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/faq")({
  head: () => ({ meta: [{ title: `${faqPage.title} — Amnay` }] }),
  component: FaqRoute,
});

function FaqRoute() {
  // a question picked in the cloud; `n` re-triggers when the same one is clicked twice
  const [pick, setPick] = useState<{ id: string; n: number } | null>(null);
  return (
    <>
      <PageHero
        label={faqPage.label}
        title={faqPage.title}
        lead={faqPage.lead}
        className="pb-12 lg:pb-16"
        aside={<QuestionCloud onPick={(id) => setPick((p) => ({ id, n: (p?.n ?? 0) + 1 }))} />}
      />
      <GuideStop id="q-explorer">
        <FaqExplorer
          categories={faqCategories}
          labels={faqPage}
          objectionIds={objectionIds}
          openId={pick}
        />
      </GuideStop>
      <GuideStop id="q-cta">
        <CtaBand
          title={faqPage.moreTitle}
          note={faqPage.moreBody}
          trial={false}
          secondary={{ label: cta.demo, href: routes.demo }}
          surface="faq_final"
        />
      </GuideStop>
    </>
  );
}

/* ─────────────────────────── hero: the question cloud ─────────────────────────── */

/** Where each bubble floats (% of the box) and how deep it sits (1 = front). */
const SPOTS = [
  { x: 4, y: 6, d: 1 },
  { x: 48, y: 0, d: 0.75 },
  { x: 54, y: 28, d: 1 },
  { x: 0, y: 36, d: 0.8 },
  { x: 0, y: 66, d: 0.9 },
  { x: 66, y: 60, d: 0.7 },
];

/** One question from each category, the frequent objections first. */
function cloudItems(): FaqItem[] {
  const all = faqCategories.flatMap((c) => c.items);
  const objections = all.filter((i) => (objectionIds as readonly string[]).includes(i.id));
  const firsts = faqCategories.map((c) => c.items[0]).filter((i): i is FaqItem => !!i);
  const seen = new Set<string>();
  return [...objections, ...firsts].filter((i) => !seen.has(i.id) && seen.add(i.id)).slice(0, SPOTS.length);
}

/**
 * Real questions from the FAQ float in layers around the lost bot. Clicking one
 * opens its answer below (the explorer scrolls to it).
 */
function QuestionCloud({ onPick }: { onPick: (id: string) => void }) {
  const reduce = useReducedMotion();
  const items = cloudItems();
  return (
    <div className="relative mx-auto h-[380px] w-full max-w-[560px] sm:h-[420px]">
      <img
        src={botImages.perdu.src}
        alt=""
        width={botImages.perdu.width}
        height={botImages.perdu.height}
        className="mask-radial-soft pointer-events-none absolute bottom-0 left-1/2 w-44 -translate-x-1/2 mix-blend-multiply sm:w-52"
      />
      <ul aria-label={faqPage.cloudHint}>
        {items.map((it, i) => {
          const spot = SPOTS[i] ?? SPOTS[0]!;
          return (
            <motion.li
              key={it.id}
              className={cn("absolute max-w-[170px] sm:max-w-[230px]", i >= 4 && "hidden sm:block")}
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, zIndex: Math.round(spot.d * 10) }}
              initial={reduce ? false : { opacity: 0, scale: 0.6, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.12, type: "spring", stiffness: 180, damping: 16 }}
            >
              <motion.button
                type="button"
                onClick={() => onPick(it.id)}
                className={cn(
                  "rounded-2xl border border-border bg-card px-4 py-3 text-start text-sm leading-snug text-foreground shadow-elevated transition-colors hover:border-primary hover:text-primary",
                  "after:absolute after:-bottom-1.5 after:left-6 after:size-3 after:rotate-45 after:border-r after:border-b after:border-border after:bg-card",
                )}
                style={{ scale: spot.d, opacity: 0.55 + spot.d * 0.45 }}
                animate={reduce ? {} : { y: [0, -6 - spot.d * 6, 0] }}
                transition={{ duration: 4 + i * 0.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
                whileHover={reduce ? {} : { scale: spot.d * 1.06 }}
              >
                {it.q}
              </motion.button>
            </motion.li>
          );
        })}
      </ul>
      <p className="type-meta absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-muted-foreground">
        {faqPage.cloudHint}
      </p>
    </div>
  );
}
