import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Sparkles } from "lucide-react";
import { TypeWriter } from "@/components/fx/TypeWriter";
import { useLoop, useMedia } from "@/components/fx/hooks";
import { AgentPortrait } from "@/components/shared/AgentPortrait";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import { SectionHeader } from "@/components/shared/SectionHeader";
import type { MemoSection } from "@/content/segments";
import { cn } from "@/lib/utils";
import type { SectionProps } from "./utils";

/**
 * Bureaux d'études: a won mémoire (tilted paper) feeds the editor, where the
 * new section types itself in the firm's style.
 */
export function MemoEditor({ index, section: s }: SectionProps<MemoSection>) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotY = useTransform(scrollYProgress, [0, 1], [-22, -4]);
  const paperX = useTransform(scrollYProgress, [0, 1], [-60, 0]);
  const lg = useMedia("(min-width: 1024px)");
  return (
    <section className="section-sable relative overflow-hidden py-24 lg:py-32">
      <div
        ref={ref}
        className="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-4">
          <SectionHeader
            index={index}
            label={s.heading.label}
            title={s.heading.title}
            highlight={s.heading.highlight}
          >
            {s.heading.lead && (
              <p className="mt-6 max-w-md text-muted-foreground">{s.heading.lead}</p>
            )}
          </SectionHeader>
        </div>
        <div className="relative min-w-0 [perspective:1600px] lg:col-span-8 lg:ps-28">
          {/* the won mémoire */}
          <motion.div
            aria-hidden
            style={reduce ? {} : { x: paperX }}
            className="absolute top-1/2 -left-8 z-10 hidden w-32 -translate-y-1/2 rotate-[-10deg] rounded-md bg-[#ffffff] p-3 shadow-elevated lg:block"
          >
            <p className="text-[10px] leading-tight text-accent-ink">{s.source}</p>
            <div className="mt-3 space-y-1.5">
              {[92, 100, 70, 96, 60, 88, 74, 90].map((w, i) => (
                <span
                  key={i}
                  className={cn(
                    "block h-1 rounded-full",
                    i === 2 || i === 3 || i === 6 ? "bg-primary/60" : "bg-foreground/12",
                  )}
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
            <span className="absolute -right-3 -bottom-3 rounded-full bg-success px-2 py-0.5 text-[10px] font-bold text-white">
              {s.wonLabel}
            </span>
          </motion.div>
          <motion.div style={reduce || !lg ? {} : { rotateY: rotY }} className="relative min-w-0">
            <ProductFrame title={`app.amnay — ${s.heading.label}`} meta={<SampleTag />}>
              <div className="grid sm:grid-cols-[0.8fr_1.4fr]">
                <div className="border-b border-border/60 p-5 sm:border-e sm:border-b-0">
                  <p className="text-xs tracking-wider text-muted-foreground uppercase">
                    {s.outlineLabel}
                  </p>
                  <ol className="mt-4 space-y-2 text-sm">
                    {s.outline.map((t) => (
                      <li
                        key={t}
                        className={cn(
                          "truncate rounded-md px-2 py-1",
                          t === s.section
                            ? "bg-primary/10 font-bold text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {t}
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="p-5">
                  <p className="flex items-center gap-1.5 text-xs text-accent-ink uppercase">
                    <Sparkles className="size-3" aria-hidden />
                    {s.agent}
                  </p>
                  <h4 className="mt-3 text-lg font-bold text-foreground">{s.section}</h4>
                  <p className="mt-2 min-h-[7.5em] text-sm leading-relaxed text-muted-foreground">
                    <TypeWriter text={s.text} active={run} speed={24} />
                  </p>
                </div>
              </div>
            </ProductFrame>
            <AgentPortrait
              agent="redacteur"
              frame="tile"
              className="absolute -right-2 -bottom-12 hidden w-28 rotate-[5deg] sm:block"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
