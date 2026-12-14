import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FileText, Quote } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { CpsSection } from "@/content/segments";
import { fill } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageChip, SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

/** Grey text lines of a page, varied per page so each jump shows a new sheet. */
function linesFor(page: number) {
  return Array.from({ length: 14 }, (_, i) => 58 + ((page * 37 + i * 23) % 42));
}

/** Travaux: what Lecteur extracted from a 176-page CPS, each fact opening its source page. */
export function CpsViewer({ index, section: s }: SectionProps<CpsSection>) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const item = s.items[active]!;
  const lines = linesFor(item.page);
  // where the quoted paragraph sits on the sheet
  const quoteAt = 3 + (item.page % 6);

  return (
    <SectionShell index={index} heading={s.heading}>
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="section-label text-muted-foreground">{s.itemsLabel}</p>
          <ul className="mt-4 space-y-2">
            {s.items.map((it, i) => (
              <li key={it.label}>
                <button
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-start transition-colors",
                    active === i
                      ? "border-primary bg-card shadow-elevated"
                      : "border-border bg-card/60 hover:border-primary/50",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block text-xs text-muted-foreground">{it.label}</span>
                    <span className="block text-sm font-bold text-foreground">{it.value}</span>
                  </span>
                  <PageChip
                    className={active === i ? "bg-primary text-primary-foreground" : undefined}
                  >
                    p. {it.page}
                  </PageChip>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <ProductFrame title={`app.amnay — ${s.file}`} meta={<SampleTag />}>
          <div className="flex gap-3 bg-foreground/[0.04] p-4 sm:gap-5 sm:p-6">
            {/* the sheet */}
            <div className="relative flex-1 overflow-hidden" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.article
                  key={item.page}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -40 }}
                  transition={{ duration: 0.4, ease }}
                  className="min-h-[440px] rounded-md bg-[#ffffff] p-5 shadow-elevated sm:p-7"
                >
                  <p className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <FileText className="size-3 shrink-0" aria-hidden />
                      <span className="truncate">{s.file}</span>
                    </span>
                    <span className="shrink-0 font-bold text-foreground">
                      {fill(s.pageLabel, { n: item.page, total: s.pages })}
                    </span>
                  </p>
                  <div className="mt-5 space-y-2.5">
                    {lines.map((w, i) =>
                      i === quoteAt ? (
                        <motion.blockquote
                          key="quote"
                          initial={reduce ? false : { backgroundSize: "0% 100%" }}
                          animate={{ backgroundSize: "100% 100%" }}
                          transition={{ duration: 0.6, ease, delay: 0.3 }}
                          className="my-4 rounded bg-no-repeat px-2 py-1.5 text-sm leading-relaxed text-foreground"
                          style={{
                            backgroundImage:
                              "linear-gradient(color-mix(in srgb, var(--primary) 18%, transparent), color-mix(in srgb, var(--primary) 18%, transparent))",
                          }}
                        >
                          <Quote className="me-1 inline size-3 text-primary" aria-hidden />
                          {item.quote}
                        </motion.blockquote>
                      ) : (
                        <span
                          key={i}
                          aria-hidden
                          className="block h-1.5 rounded-full bg-foreground/10"
                          style={{ width: `${w}%` }}
                        />
                      ),
                    )}
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {/* where we are in the 176 pages */}
            <div className="relative w-3 shrink-0 rounded-full bg-foreground/10" aria-hidden>
              {s.items.map((it) => (
                <span
                  key={it.label}
                  className="absolute inset-x-0 h-0.5 bg-foreground/30"
                  style={{ top: `${(it.page / s.pages) * 100}%` }}
                />
              ))}
              <span
                className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateY(${(item.page / s.pages) * 100}%)` }}
              >
                <span className="absolute -top-2.5 -left-1 h-5 w-5 rounded-full border-2 border-card bg-primary" />
              </span>
            </div>
          </div>
        </ProductFrame>
      </div>
    </SectionShell>
  );
}
