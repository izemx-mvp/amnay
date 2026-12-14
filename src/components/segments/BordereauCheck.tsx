import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { AlertTriangle, Check, ChevronDown } from "lucide-react";
import { useTicker } from "@/components/fx/hooks";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { BordereauSection } from "@/content/segments";
import { fill, frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageChip, SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

/**
 * Fournisseurs: each line of a sample bordereau checked against the
 * supplier's product sheet, one after the other once the table is in view.
 */
export function BordereauCheck({ index, section: s }: SectionProps<BordereauSection>) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  const [checked, setChecked] = useState(0);
  const firstGap = s.rows.findIndex((r) => !r.ok);
  const [open, setOpen] = useState<number | null>(firstGap >= 0 ? firstGap : null);
  const done = reduce ? s.rows.length : checked;
  useTicker(inView && !reduce && checked < s.rows.length, 220, () =>
    setChecked((c) => Math.min(s.rows.length, c + 1)),
  );

  const okCount = s.rows.filter((r) => r.ok).length;
  const cols = "md:grid-cols-[40px_minmax(0,1.3fr)_56px_minmax(0,1.6fr)_150px]";

  return (
    <SectionShell index={index} heading={s.heading} sable>
      <ProductFrame title={`app.amnay — ${s.file}`} meta={<SampleTag />}>
        <div ref={ref}>
          <div
            className={cn(
              "hidden gap-4 border-b border-border/60 bg-secondary/40 px-5 py-2.5 text-xs tracking-wider text-muted-foreground uppercase md:grid",
              cols,
            )}
          >
            <span>N°</span>
            <span>{s.columns.designation}</span>
            <span className="text-end">{s.columns.qty}</span>
            <span>{s.columns.spec}</span>
            <span>{s.columns.check}</span>
          </div>
          <ol>
            {s.rows.map((row, i) => {
              const isChecked = i < done;
              const isOpen = open === i && isChecked;
              return (
                <li key={row.designation} className="border-b border-border/40 last:border-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    disabled={!isChecked}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className={cn(
                      "grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 text-start text-sm transition-colors hover:bg-secondary/40 disabled:cursor-default disabled:hover:bg-transparent",
                      cols,
                      isOpen && "bg-secondary/50",
                    )}
                  >
                    <span className="hidden text-muted-foreground md:block">{i + 1}</span>
                    <span className="font-bold text-foreground">{row.designation}</span>
                    <span className="text-end text-muted-foreground">
                      <span className="md:hidden">{s.columns.qty} </span>
                      {frNumber(row.qty)}
                    </span>
                    <span className="col-span-2 text-muted-foreground md:col-span-1">
                      {row.spec}
                    </span>
                    <span className="col-span-2 flex items-center justify-between gap-2 md:col-span-1">
                      <Verdict checked={isChecked} ok={row.ok} labels={s.labels} />
                      {isChecked && (
                        <ChevronDown
                          className={cn(
                            "size-4 text-muted-foreground transition-transform",
                            isOpen && "rotate-180",
                          )}
                          aria-hidden
                        />
                      )}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.25, ease }}
                        className="overflow-hidden"
                      >
                        <p
                          className={cn(
                            "mx-5 mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border px-3 py-2.5 text-sm",
                            row.ok
                              ? "border-success/30 bg-success/[0.06] text-foreground"
                              : "border-warning/40 bg-warning/[0.08] text-foreground",
                          )}
                        >
                          <span className="font-bold">{row.detail}</span>
                          <PageChip>{fill(s.labels.page, { n: row.page })}</PageChip>
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
          <p
            className={cn(
              "flex items-center gap-2 border-t border-border/60 px-5 py-4 text-sm font-bold text-foreground transition-opacity duration-500",
              done < s.rows.length && "opacity-0",
            )}
            aria-live="polite"
          >
            <AlertTriangle className="size-4 text-warning" aria-hidden />
            {fill(s.labels.summary, { ok: okCount, gap: s.rows.length - okCount })}
          </p>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}

function Verdict({
  checked,
  ok,
  labels,
}: {
  checked: boolean;
  ok: boolean;
  labels: BordereauSection["labels"];
}) {
  if (!checked) return <span className="h-6 w-20 rounded-md bg-foreground/[0.06]" aria-hidden />;
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold",
        ok
          ? "border-success/40 bg-success/10 text-success"
          : "border-warning/40 bg-warning/10 text-warning",
      )}
    >
      {ok ? (
        <Check className="size-3" aria-hidden />
      ) : (
        <AlertTriangle className="size-3" aria-hidden />
      )}
      {ok ? labels.ok : labels.gap}
    </motion.span>
  );
}
