import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useFinePointer } from "@/components/fx/hooks";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import { ScoreBadge } from "@/components/shared/ScoreBadge";
import type { CatalogueSection } from "@/content/segments";
import { cn } from "@/lib/utils";
import { SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

/**
 * Fournisseurs: product families on the left, the week's tenders on the right.
 * Pointing at a family lights its tenders up; choosing it filters the list.
 */
export function CatalogueMatch({ index, section: s }: SectionProps<CatalogueSection>) {
  const [filter, setFilter] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const lit = preview ?? filter;
  const list = filter ? s.tenders.filter((t) => t.family === filter) : s.tenders;
  const nameOf = (id: string) => s.families.find((f) => f.id === id)?.name ?? id;
  const countOf = (id: string) => s.tenders.filter((t) => t.family === id).length;

  const choice = (id: string | null, label: string, count: number) => (
    <button
      key={id ?? "all"}
      type="button"
      aria-pressed={filter === id}
      onClick={() => setFilter(id)}
      onPointerEnter={fine && id ? () => setPreview(id) : undefined}
      onPointerLeave={fine ? () => setPreview(null) : undefined}
      className={cn(
        "flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-start text-sm transition-colors lg:w-full",
        filter === id
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:border-primary/50",
      )}
    >
      <span className="font-bold">{label}</span>
      <span
        className={cn(
          "rounded-full px-2 text-xs",
          filter === id ? "bg-primary-foreground/20" : "bg-secondary text-muted-foreground",
        )}
      >
        {count}
      </span>
    </button>
  );

  return (
    <SectionShell index={index} heading={s.heading}>
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="section-label text-muted-foreground">{s.familiesLabel}</p>
          <div className="mt-4 flex flex-wrap gap-2 lg:flex-col">
            {choice(null, s.allLabel, s.tenders.length)}
            {s.families.map((f) => choice(f.id, f.name, countOf(f.id)))}
          </div>
        </div>

        <ProductFrame title={`app.amnay — ${s.tendersLabel}`} meta={<SampleTag />}>
          <ul className="min-h-[420px]">
            <AnimatePresence initial={false} mode="popLayout">
              {list.map((t) => {
                const on = lit === t.family;
                return (
                  <motion.li
                    key={t.ref}
                    layout={!reduce}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: lit && !on ? 0.35 : 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: reduce ? 0 : 0.3, ease }}
                    className={cn(
                      "flex items-center gap-3 border-b border-border/40 px-4 py-3 transition-colors last:border-0",
                      on && "bg-secondary/60",
                    )}
                  >
                    <ScoreBadge score={t.score} />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm sm:truncate font-bold text-foreground">
                        {t.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {t.buyer} · {t.ref}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "hidden rounded-md px-2 py-0.5 text-xs whitespace-nowrap sm:inline",
                        on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground",
                      )}
                    >
                      {nameOf(t.family)}
                    </span>
                    <span className="w-9 text-end text-xs text-muted-foreground">
                      J-{t.deadlineDays}
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </ProductFrame>
      </div>
    </SectionShell>
  );
}
