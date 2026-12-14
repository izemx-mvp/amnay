import { useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { AlertTriangle, Check } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { GuaranteesSection } from "@/content/segments";
import { fill, frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

/** One shade per open tender, darkest first (all from the charter blue). */
const SHADES = [1, 0.8, 0.62, 0.46, 0.32];

/**
 * Travaux: provisional guarantees tied up across open tenders, against the
 * bank line, with expected releases and room for the next bid.
 */
export function BankGuarantees({ index, section: s }: SectionProps<GuaranteesSection>) {
  const [next, setNext] = useState(s.next.default);
  const [focus, setFocus] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const id = useId();

  const committed = s.tenders.reduce((n, t) => n + t.amount, 0);
  const available = s.line - committed;
  const left = available - next;
  const share = (n: number) => (n / s.line) * 100;
  const releases = [...new Set(s.tenders.map((t) => t.release))].map((month) => ({
    month,
    amount: s.tenders.filter((t) => t.release === month).reduce((n, t) => n + t.amount, 0),
  }));
  const biggest = Math.max(...releases.map((r) => r.amount));
  const pct = ((next - s.next.min) / (s.next.max - s.next.min)) * 100;

  return (
    <SectionShell index={index} heading={s.heading} sable>
      <ProductFrame title="app.amnay — Cautions provisoires" meta={<SampleTag />}>
        <div ref={ref} className="p-5 sm:p-8">
          <dl className="grid gap-2 sm:grid-cols-3 sm:gap-3">
            {[
              [s.labels.line, s.line, "text-foreground"],
              [s.labels.committed, committed, "text-primary"],
              [s.labels.available, available, "text-success"],
            ].map(([k, v, c]) => (
              <div key={k as string} className="flex items-baseline justify-between gap-3 sm:block">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className={cn("text-lg font-bold sm:mt-1 sm:text-2xl", c as string)}>
                  {frNumber(v as number)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">MAD</span>
                </dd>
              </div>
            ))}
          </dl>

          {/* the bank line: one block per guarantee, then the next bid */}
          <div
            className="relative mt-6 flex h-10 overflow-hidden rounded-lg bg-secondary"
            aria-hidden
          >
            <motion.div
              className="flex h-full origin-left"
              style={{ width: `${share(committed)}%` }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={inView || reduce ? { scaleX: 1 } : {}}
              transition={{ duration: 0.9, ease }}
            >
              {s.tenders.map((t, i) => (
                <span
                  key={t.ref}
                  className="h-full border-e-2 border-card bg-primary transition-opacity duration-200"
                  style={{
                    width: `${(t.amount / committed) * 100}%`,
                    opacity: focus && focus !== t.ref ? 0.18 : SHADES[i % SHADES.length],
                  }}
                />
              ))}
            </motion.div>
            <span
              className={cn(
                "h-full border-2 border-dashed",
                left < 0
                  ? "border-destructive bg-destructive/15"
                  : "border-foreground/50 bg-card/60",
              )}
              style={{ width: `${Math.min(share(next), share(available))}%` }}
            />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <ul className="divide-y divide-border/50" onPointerLeave={() => setFocus(null)}>
              {s.tenders.map((t, i) => (
                <li
                  key={t.ref}
                  tabIndex={0}
                  onPointerEnter={() => setFocus(t.ref)}
                  onFocus={() => setFocus(t.ref)}
                  onBlur={() => setFocus(null)}
                  className="grid grid-cols-[12px_minmax(0,1fr)_auto] items-center gap-3 py-3 outline-none focus-visible:bg-secondary/50"
                >
                  <span
                    aria-hidden
                    className="size-3 rounded-sm bg-primary"
                    style={{ opacity: SHADES[i % SHADES.length] }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-foreground">
                      {t.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t.ref} · {s.labels.release} : {t.release}
                    </span>
                  </span>
                  <span className="text-sm font-bold whitespace-nowrap text-foreground">
                    {frNumber(t.amount)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-8">
              <div>
                <p className="section-label text-muted-foreground">{s.labels.release}</p>
                <ul className="mt-4 space-y-3">
                  {releases.map((r) => (
                    <li
                      key={r.month}
                      className="grid grid-cols-[64px_1fr_auto] items-center gap-3 text-sm"
                    >
                      <span className="text-foreground capitalize">{r.month}</span>
                      <span className="h-2 overflow-hidden rounded-full bg-secondary">
                        <span
                          className="block h-full origin-left rounded-full bg-success/70"
                          style={{ transform: `scaleX(${r.amount / biggest})` }}
                        />
                      </span>
                      <span className="text-muted-foreground">+{frNumber(r.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor={id} className="text-sm text-muted-foreground">
                    {s.labels.next}
                  </label>
                  <output htmlFor={id} className="text-lg font-bold text-foreground">
                    {frNumber(next)} MAD
                  </output>
                </div>
                <input
                  id={id}
                  type="range"
                  className="range-brand mt-2"
                  min={s.next.min}
                  max={s.next.max}
                  step={s.next.step}
                  value={next}
                  onChange={(e) => setNext(Number(e.target.value))}
                  style={{ ["--p" as string]: `${pct}%` }}
                />
                <p
                  className={cn(
                    "mt-3 flex items-start gap-2 rounded-lg border p-3 text-sm font-bold",
                    left < 0
                      ? "border-destructive/40 bg-destructive/10 text-destructive"
                      : "border-success/40 bg-success/10 text-success",
                  )}
                  aria-live="polite"
                >
                  {left < 0 ? (
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  ) : (
                    <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                  )}
                  {left < 0
                    ? fill(s.labels.exceeds, { n: frNumber(-left) })
                    : fill(s.labels.fits, { n: frNumber(left) })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}
