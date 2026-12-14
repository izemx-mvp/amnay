import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Ticker } from "@/components/fx/Ticker";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { FunnelSection } from "@/content/segments";
import { cn } from "@/lib/utils";
import { Segmented, SectionShell } from "./shared";
import { type SectionProps } from "./utils";

/** Bar width on a log scale, so 1 240 and 5 can sit in the same funnel. */
function widthOf(n: number, max: number) {
  return 0.22 + (0.78 * Math.log(Math.max(n, 1) + 1)) / Math.log(max + 1);
}

const TONES = ["bg-foreground/12", "bg-primary/35", "bg-primary/65", "bg-primary"];

/** Sociétés de services: from every notice of the week to the few worth working, per service. */
export function WeeklyFunnel({ index, section: s }: SectionProps<FunnelSection>) {
  const [service, setService] = useState(s.services[0]!.name);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const shown = useInView(ref, { once: true, amount: 0.4 }) || !!reduce;
  const counts = s.services.find((x) => x.name === service)!.counts;
  const max = counts[0]!;

  return (
    <SectionShell index={index} heading={s.heading} sable>
      <ProductFrame title="app.amnay — Veille · Services" meta={<SampleTag />}>
        <div className="border-b border-border/60 p-4 sm:px-6">
          <Segmented
            id="funnel"
            label={s.switchLabel}
            value={service}
            onChange={setService}
            options={s.services.map((x) => ({ value: x.name, label: x.name }))}
            className="w-fit flex-wrap"
          />
        </div>
        <ol ref={ref} className="space-y-5 p-5 sm:p-8">
          {s.stages.map((stage, i) => {
            const n = counts[i] ?? 0;
            return (
              <li
                key={stage}
                className="grid items-center gap-x-6 gap-y-2 md:grid-cols-[240px_1fr_96px]"
              >
                <p className="flex items-baseline justify-between gap-3 text-sm text-foreground md:block">
                  <span>{stage}</span>
                  <span className="text-2xl font-bold text-foreground md:hidden">
                    <Ticker value={n} duration={0.7} />
                  </span>
                </p>
                <div className="relative h-11">
                  <motion.span
                    aria-hidden
                    className={cn("absolute inset-0 rounded-md", TONES[i] ?? "bg-primary")}
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: shown ? widthOf(n, max) : 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 90,
                      damping: 18,
                      delay: reduce ? 0 : i * 0.08,
                    }}
                  />
                </div>
                <p className="hidden text-end text-3xl font-bold text-foreground md:block">
                  <Ticker value={n} duration={0.7} />
                </p>
              </li>
            );
          })}
        </ol>
      </ProductFrame>
    </SectionShell>
  );
}
