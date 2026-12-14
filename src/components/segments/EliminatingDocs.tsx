import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ShieldCheck, X } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { EliminatingSection } from "@/content/segments";
import { fill } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageChip, Segmented, SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

type Mode = "without" | "with";

/** Travaux: the eliminating documents of a sample CPS, without and with Amnay's checks. */
export function EliminatingDocs({ index, section: s }: SectionProps<EliminatingSection>) {
  const [mode, setMode] = useState<Mode>("without");
  const reduce = useReducedMotion();
  const complete = mode === "with";

  return (
    <SectionShell index={index} heading={s.heading} sable>
      <Segmented
        id="pieces"
        label={`${s.toggle.without} / ${s.toggle.with}`}
        value={mode}
        onChange={setMode}
        options={[
          { value: "without", label: s.toggle.without },
          { value: "with", label: s.toggle.with },
        ]}
        className="w-fit"
      />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <ProductFrame title={`app.amnay — ${s.file}`} meta={<SampleTag />}>
          <ul className="divide-y divide-border/40">
            {s.items.map((item) => {
              const missing = !complete && item.missedWithout;
              return (
                <li
                  key={item.name}
                  className={cn(
                    "flex items-start gap-3 px-5 py-4 transition-colors duration-300",
                    missing && "bg-destructive/[0.06]",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-300",
                      missing
                        ? "bg-destructive text-destructive-foreground"
                        : "bg-success text-success-foreground",
                    )}
                  >
                    {missing ? (
                      <X className="size-3.5" aria-hidden />
                    ) : (
                      <Check className="size-3.5" aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-foreground">{item.name}</span>
                    <span className="block text-sm text-muted-foreground">{item.detail}</span>
                  </span>
                  <PageChip>{fill(s.pageLabel, { n: item.page })}</PageChip>
                </li>
              );
            })}
          </ul>
        </ProductFrame>

        <div className="lg:sticky lg:top-28 lg:self-start" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, rotate: complete ? -2 : 2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease }}
              className={cn(
                "rounded-xl border-2 p-6 sm:p-8",
                complete
                  ? "border-success bg-success/[0.07]"
                  : "border-destructive bg-destructive/[0.06]",
              )}
            >
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-full",
                  complete
                    ? "bg-success text-success-foreground"
                    : "bg-destructive text-destructive-foreground",
                )}
              >
                {complete ? (
                  <ShieldCheck className="size-6" aria-hidden />
                ) : (
                  <X className="size-6" aria-hidden />
                )}
              </span>
              <p
                className={cn(
                  "mt-5 text-3xl font-bold tracking-tight",
                  complete ? "text-success" : "text-destructive",
                )}
              >
                {complete ? s.verdicts.complete : s.verdicts.rejected}
              </p>
              <p className="mt-2 text-foreground">
                {complete ? s.verdicts.completeNote : s.verdicts.rejectedNote}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </SectionShell>
  );
}
