import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { AlertTriangle, Bell, Check, FileCheck2 } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { VaultSection } from "@/content/segments";
import { fill } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SectionShell } from "./shared";
import { type SectionProps } from "./utils";

/**
 * Sociétés de services: administrative documents on a 12-month line. Once in
 * view, time runs for the first document until it crosses its J-30 reminder
 * and turns orange.
 */
export function DocumentVault({ index, section: s }: SectionProps<VaultSection>) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const moving = s.docs.findIndex((d) => d.startDays !== undefined);
  const target = s.docs[moving];
  const [days, setDays] = useState(target?.startDays ?? target?.days ?? 0);

  useEffect(() => {
    if (!target || !inView) return;
    if (reduce) {
      setDays(target.days);
      return;
    }
    const controls = animate(target.startDays ?? target.days, target.days, {
      duration: 2.4,
      delay: 0.5,
      ease: "easeInOut",
      onUpdate: (v) => setDays(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, target]);

  const docs = s.docs.map((d, i) => ({ ...d, days: i === moving ? days : d.days }));
  const at = (d: number) => Math.min(100, Math.max(0, (d / s.horizonDays) * 100));

  return (
    <SectionShell index={index} heading={s.heading}>
      <ProductFrame title="app.amnay — Coffre-fort" meta={<SampleTag />}>
        <div ref={ref} className="p-5 sm:p-8">
          {/* the 12-month line (tablet and up) */}
          <div className="relative hidden h-28 md:block" aria-hidden>
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-secondary" />
            <span className="absolute top-1/2 left-0 h-6 w-0.5 -translate-y-1/2 bg-foreground" />
            <span className="type-meta absolute bottom-0 left-0 font-bold text-foreground">
              {s.todayLabel}
            </span>
            <span className="type-meta absolute right-0 bottom-0 text-muted-foreground">
              {s.horizonLabel}
            </span>
            {docs.map((d, i) => {
              const due = d.days <= s.reminderDays;
              return (
                // a full-width layer moved with transform: no layout work while it slides
                <div
                  key={d.name}
                  className="absolute inset-0"
                  style={{ transform: `translateX(${at(d.days)}%)` }}
                >
                  <span
                    className={cn(
                      "absolute top-1/2 left-0 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card transition-colors duration-300",
                      due ? "bg-warning" : "bg-primary",
                    )}
                  />
                  <span
                    className={cn(
                      "absolute left-0 -translate-x-1/2 rounded-md px-2 py-0.5 text-xs font-bold whitespace-nowrap transition-colors duration-300",
                      i % 2 ? "bottom-[calc(50%+14px)]" : "top-[calc(50%+14px)]",
                      due ? "bg-warning text-warning-foreground" : "bg-secondary text-foreground",
                    )}
                  >
                    {d.short}
                  </span>
                </div>
              );
            })}
          </div>

          <ul className="grid gap-3 md:mt-8 md:grid-cols-5">
            {docs.map((d) => (
              <DocCard key={d.name} doc={d} s={s} />
            ))}
          </ul>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}

function DocCard({ doc, s }: { doc: VaultSection["docs"][number]; s: VaultSection }) {
  const due = doc.days <= s.reminderDays;
  const reduce = useReducedMotion();
  return (
    <li
      className={cn(
        "flex flex-col rounded-lg border p-4 transition-colors duration-300",
        due ? "border-warning/60 bg-warning/[0.07]" : "border-border bg-background",
      )}
    >
      <p className="flex items-start gap-2 text-sm font-bold text-foreground">
        <FileCheck2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        {doc.name}
      </p>
      <p
        className={cn(
          "mt-3 inline-flex w-fit items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold",
          due ? "bg-warning text-warning-foreground" : "bg-success/10 text-success",
        )}
      >
        {due ? (
          <AlertTriangle className="size-3" aria-hidden />
        ) : (
          <Check className="size-3" aria-hidden />
        )}
        {due ? s.labels.renew : s.labels.ok}
      </p>
      <p className="mt-3 text-sm text-foreground">{fill(s.labels.expiresIn, { n: doc.days })}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden>
        <motion.span
          className={cn(
            "block h-full origin-left rounded-full",
            due ? "bg-warning" : "bg-primary/60",
          )}
          animate={{ scaleX: Math.min(1, doc.days / s.horizonDays) }}
          initial={false}
          transition={reduce ? { duration: 0 } : { duration: 0.2 }}
        />
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Bell className={cn("size-3", due && "text-warning")} aria-hidden />
        {due
          ? s.labels.reminderSent
          : fill(s.labels.reminderPlanned, { n: doc.days - s.reminderDays })}
      </p>
    </li>
  );
}
