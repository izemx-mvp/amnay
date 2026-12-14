import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { CalendarRange } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { PlanningSection } from "@/content/segments";
import { SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

/** Bureaux d'études: the provisional schedule Amnay drafts for the mémoire, drawn as a Gantt. */
export function PlanningGantt({ index, section: s }: SectionProps<PlanningSection>) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const show = inView || !!reduce;
  const weeks = Array.from({ length: s.weeks }, (_, i) => i + 1);
  const pct = (w: number) => ((w - 1) / s.weeks) * 100;
  // week columns behind the bars, without one DOM node per cell
  const grid = {
    backgroundImage: `repeating-linear-gradient(to right, transparent 0, transparent calc(${100 / s.weeks}% - 1px), var(--border) calc(${100 / s.weeks}% - 1px), var(--border) ${100 / s.weeks}%)`,
  };

  return (
    <SectionShell index={index} heading={s.heading}>
      <ProductFrame title={s.frameTitle} meta={<SampleTag />}>
        <div ref={ref} className="p-4 sm:p-8">
          {/* week header */}
          <div className="grid gap-x-4 md:grid-cols-[240px_1fr]">
            <span className="hidden md:block" />
            <div
              className="grid text-center text-[10px] text-muted-foreground sm:text-xs"
              style={{ gridTemplateColumns: `repeat(${s.weeks}, 1fr)` }}
            >
              {weeks.map((w) => (
                <span key={w}>
                  {s.weekPrefix}
                  {w}
                </span>
              ))}
            </div>
          </div>

          <ol className="mt-3 space-y-3">
            {s.phases.map((p, i) => (
              <li
                key={p.name}
                className="grid items-center gap-x-4 gap-y-1.5 md:grid-cols-[240px_1fr]"
              >
                <p className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-bold text-foreground">{p.name}</span>
                  <span className="text-xs whitespace-nowrap text-muted-foreground">
                    {p.start === p.end
                      ? `${s.weekPrefix}${p.start}`
                      : `${s.weekPrefix}${p.start}–${s.weekPrefix}${p.end}`}
                  </span>
                </p>
                <div className="relative h-8 rounded-md bg-secondary/60" style={grid}>
                  {p.milestone ? (
                    <motion.span
                      aria-hidden
                      className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[3px] bg-success"
                      style={{ left: `${pct(p.start) + 50 / s.weeks}%` }}
                      initial={reduce ? false : { scale: 0 }}
                      animate={show ? { scale: 1 } : {}}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 16,
                        delay: 0.25 + i * 0.18,
                      }}
                    />
                  ) : (
                    <motion.span
                      aria-hidden
                      className="absolute inset-y-1.5 origin-left rounded bg-primary"
                      style={{
                        left: `${pct(p.start)}%`,
                        width: `${((p.end - p.start + 1) / s.weeks) * 100}%`,
                        opacity: 0.55 + (0.45 * (i + 1)) / s.phases.length,
                      }}
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={show ? { scaleX: 1 } : {}}
                      transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.18 }}
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-6 flex items-center gap-2 border-t border-border/60 pt-4 text-sm text-muted-foreground">
            <CalendarRange className="size-4 text-primary" aria-hidden />
            {s.durationNote}
          </p>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}
