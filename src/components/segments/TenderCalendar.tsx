import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Bell, CalendarDays, MapPin } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { CalendarSection } from "@/content/segments";
import { cn } from "@/lib/utils";
import { SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

/** Travaux: the key dates of a sample tender, Amnay's reminders, the mandatory visit in front. */
export function TenderCalendar({ index, section: s }: SectionProps<CalendarSection>) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const show = inView || !!reduce;
  const at = (day: number) => (day / s.span) * 100;
  const targets = [...new Set(s.reminders.map((r) => r.target))];
  // phones: one list, events and reminders in date order
  const merged = [
    ...s.events.map((e, i) => ({ kind: "event" as const, day: e.day, order: i, e })),
    ...s.reminders.map((r, i) => ({ kind: "reminder" as const, day: r.day, order: i, r })),
  ].sort((a, b) => a.day - b.day || a.order - b.order);

  return (
    <SectionShell index={index} heading={s.heading}>
      <ProductFrame title={`app.amnay — ${s.tender}`} meta={<SampleTag />}>
        <div ref={ref} className="p-5 sm:p-8">
          {/* desktop: a scaled line with cards above and below */}
          <div className="relative hidden h-[300px] lg:block">
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-secondary" />
            <motion.div
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-1 origin-left -translate-y-1/2 rounded-full bg-primary"
              initial={reduce ? false : { scaleX: 0 }}
              animate={show ? { scaleX: 1 } : {}}
              transition={{ duration: 1.4, ease }}
            />
            {s.reminders.map((r) => (
              <span
                key={`${r.target}-${r.label}`}
                title={`${r.label} · ${r.target} · ${r.date}`}
                className="absolute top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-primary"
                style={{ left: `${at(r.day)}%` }}
              >
                <Bell className="size-3" aria-hidden />
              </span>
            ))}
            {s.events.map((e, i) => {
              const above = i % 2 === 0;
              const edge = e.day === 0 ? "start" : e.day === s.span ? "end" : "mid";
              return (
                <motion.div
                  key={e.label}
                  className="absolute inset-y-0 w-0"
                  style={{ left: `${at(e.day)}%` }}
                  initial={reduce ? false : { opacity: 0, y: above ? 10 : -10 }}
                  animate={show ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.45, ease, delay: 0.2 + at(e.day) / 100 }}
                >
                  <span
                    className={cn(
                      "absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card",
                      e.mandatory ? "size-5 bg-primary" : "size-3.5 bg-foreground",
                    )}
                  />
                  <div
                    className={cn(
                      "absolute flex w-40 xl:w-48",
                      above ? "bottom-1/2 flex-col" : "top-1/2 flex-col-reverse",
                      edge === "start" && "left-0 items-start",
                      edge === "mid" && "left-0 -translate-x-1/2 items-center",
                      edge === "end" && "right-0 items-end",
                    )}
                  >
                    <EventCard e={e} mandatory={s.labels.mandatory} className="w-full" />
                    <span aria-hidden className="h-7 w-px bg-border-strong" />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* phones and tablets: vertical list */}
          <ol className="relative space-y-3 ps-6 lg:hidden">
            <span
              aria-hidden
              className="absolute inset-y-1 start-[7px] w-0.5 rounded-full bg-secondary"
            />
            {merged.map((m) =>
              m.kind === "event" ? (
                <li key={`e-${m.e.label}`} className="relative">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-4 -start-6 size-4 rounded-full border-2 border-card",
                      m.e.mandatory ? "bg-primary" : "bg-foreground",
                    )}
                  />
                  <EventCard e={m.e} mandatory={s.labels.mandatory} />
                </li>
              ) : (
                <li
                  key={`r-${m.r.target}-${m.r.label}`}
                  className="relative flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <span className="absolute -start-6 flex size-4 items-center justify-center rounded-full border border-border bg-card text-primary">
                    <Bell className="size-2.5" aria-hidden />
                  </span>
                  <span className="font-bold text-foreground">{m.r.label}</span>
                  {m.r.target} · {m.r.date}
                </li>
              ),
            )}
          </ol>

          {/* reminders, grouped by the date they protect */}
          <div className="mt-6 hidden gap-3 border-t border-border/60 pt-5 lg:grid lg:grid-cols-2">
            {targets.map((t) => (
              <p
                key={t}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
              >
                <Bell className="size-4 text-primary" aria-hidden />
                <span className="font-bold text-foreground">
                  {s.labels.reminder} · {t}
                </span>
                {s.reminders
                  .filter((r) => r.target === t)
                  .map((r) => `${r.label} (${r.date})`)
                  .join(" · ")}
              </p>
            ))}
          </div>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}

function EventCard({
  e,
  mandatory,
  className,
}: {
  e: CalendarSection["events"][number];
  mandatory: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-3",
        e.mandatory
          ? "border-primary bg-primary text-primary-foreground shadow-elevated"
          : "border-border bg-card",
        className,
      )}
    >
      <p
        className={cn(
          "flex items-center gap-1.5 text-xs",
          e.mandatory ? "text-primary-foreground/85" : "text-muted-foreground",
        )}
      >
        <CalendarDays className="size-3" aria-hidden />
        {e.date}
      </p>
      <p
        className={cn(
          "mt-1 text-sm font-bold",
          e.mandatory ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {e.label}
      </p>
      {e.mandatory && (
        <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-primary-foreground px-1.5 py-0.5 text-xs font-bold text-primary">
          <MapPin className="size-3" aria-hidden />
          {mandatory}
        </p>
      )}
    </div>
  );
}
