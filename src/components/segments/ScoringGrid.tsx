import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FileText, PenLine } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { ScoringGridSection } from "@/content/segments";
import { cn } from "@/lib/utils";
import { ScoringDonut } from "./lazyCharts";
import { LazyMount, PageChip, SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

/** Bureaux d'études: the technical scoring of a sample CPS, criterion by criterion. */
export function ScoringGrid({ index, section: s }: SectionProps<ScoringGridSection>) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const total = s.criteria.reduce((sum, c) => sum + c.weight, 0);
  const current = s.criteria[active]!;

  return (
    <SectionShell index={index} heading={s.heading}>
      <ProductFrame title={`app.amnay — ${s.file}`} meta={<SampleTag />}>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          {/* donut + criteria */}
          <div className="border-b border-border/60 p-5 sm:p-8 lg:border-e lg:border-b-0">
            <div className="relative mx-auto aspect-square w-full max-w-[280px]">
              <LazyMount minHeight={0} className="absolute inset-0">
                <ScoringDonut
                  data={s.criteria}
                  active={active}
                  onSelect={setActive}
                  animate={!reduce}
                />
              </LazyMount>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-bold text-foreground">{total}</span>
                <span className="text-xs text-muted-foreground">{s.totalLabel}</span>
              </div>
            </div>
            <p className="type-meta mt-6 text-muted-foreground">{s.hint}</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {s.criteria.map((c, i) => (
                <li key={c.name}>
                  <button
                    type="button"
                    aria-pressed={active === i}
                    onClick={() => setActive(i)}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-start text-sm transition-colors",
                      active === i
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:border-primary/50",
                    )}
                  >
                    <span className="font-bold">{c.name}</span>
                    <span
                      className={active === i ? "text-primary-foreground" : "text-muted-foreground"}
                    >
                      {c.weight} {s.labels.points}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* what the CPS asks for the chosen criterion */}
          <div className="relative min-h-[320px] p-5 sm:p-8" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.name}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease }}
              >
                <p className="flex items-baseline gap-3">
                  <span className="text-5xl font-bold text-primary">{current.weight}</span>
                  <span className="text-sm text-muted-foreground">
                    / {total} {s.labels.points}
                  </span>
                </p>
                <h3 className="h3-card mt-2 text-foreground">{current.name}</h3>

                <p className="section-label mt-8 text-muted-foreground">{s.labels.asks}</p>
                <p className="mt-2 leading-relaxed text-foreground">{current.asks}</p>

                <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-border bg-background p-4">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <FileText className="size-3.5" aria-hidden />
                      {s.labels.source}
                    </dt>
                    <dd className="mt-2 flex flex-wrap items-center gap-2 text-sm text-foreground">
                      <span className="truncate">{s.file}</span>
                      <PageChip>p. {current.page}</PageChip>
                    </dd>
                  </div>
                  <div className="rounded-lg border border-primary/40 bg-primary/[0.06] p-4">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <PenLine className="size-3.5" aria-hidden />
                      {s.labels.answer}
                    </dt>
                    <dd className="mt-2 text-sm font-bold text-foreground">{current.answer}</dd>
                  </div>
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}
