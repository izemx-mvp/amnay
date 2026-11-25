import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { Pictogram } from "@/components/brand/Logo";
import { useLoop } from "@/components/fx/hooks";
import { Magnetic } from "@/components/fx/Magnetic";
import { TiltCard } from "@/components/fx/TiltCard";
import { AppLink } from "@/components/shared/AppLink";
import { SceneImage } from "@/components/shared/Mascot";
import { SectionHeader, type SectionHeading } from "@/components/shared/SectionHeader";
import { mascotsOnLight, type ImageAsset } from "@/config/images";
import { founders } from "@/config/site";
import { foundersPassCopy as copy } from "@/content/blocks";
import { fill } from "@/lib/format";
import { pushDataLayer } from "@/lib/tracking";
import { cn } from "@/lib/utils";

type Left = { days: number; hours: number; minutes: number };

function timeLeft(target: number): Left {
  const ms = Math.max(0, target - Date.now());
  const m = Math.floor(ms / 60000);
  return { days: Math.floor(m / 1440), hours: Math.floor((m % 1440) / 60), minutes: m % 60 };
}

function useCountdown(iso: string) {
  const [left, setLeft] = useState<Left | null>(null);
  useEffect(() => {
    const target = new Date(iso).getTime();
    const update = () => setLeft(timeLeft(target));
    update();
    const t = setInterval(update, 15000);
    return () => clearInterval(t);
  }, [iso]);
  return left;
}

type FoundersPassProps = {
  heading?: SectionHeading;
  cta: { label: string; href: string };
  /** Tighter top spacing when the pass sits right under a page hero. */
  flush?: boolean;
  /** Illustration beside the heading (split layout, image side). */
  scene?: ImageAsset;
};

/** The Fondateurs ticket: discount, conditions, countdown, 50-segment places bar. */
export function FoundersPass({ heading, cta, flush, scene }: FoundersPassProps) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);
  const left = useCountdown(founders.deadlineISO);
  const taken = founders.placesTotal - founders.placesLeft;
  const serial = `${String(taken + 1).padStart(2, "0")}/${founders.placesTotal}`;

  return (
    <section
      className={cn("relative overflow-hidden", flush ? "pb-24 lg:pb-32" : "py-24 lg:py-32")}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* scene art is navy: light surfaces show the heading alone until it is redrawn */}
        {heading && scene && mascotsOnLight ? (
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <SectionHeader {...heading} />
            </div>
            <SceneImage
              image={scene}
              fade
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="mx-auto w-full max-w-xl lg:col-span-6 lg:max-w-none"
            />
          </div>
        ) : (
          heading && <SectionHeader {...heading} />
        )}

        <div ref={ref} data-run={run} className={cn("relative", heading && "mt-16")}>
          {/* the pass: CSS 3D tilt toward the pointer (sway on touch), no WebGL */}
          <TiltCard>
            <div className="relative grid overflow-hidden rounded-xl border border-border bg-card shadow-elevated lg:grid-cols-[1fr_320px]">
              {/* main */}
              <div className="relative p-7 sm:p-10">
                <div className="type-label flex flex-wrap items-center justify-between gap-3 tracking-[0.08em] text-muted-foreground uppercase">
                  <span>{copy.passLabel}</span>
                  <span className="text-accent-ink">
                    {copy.serialPrefix} {serial}
                  </span>
                </div>

                <p className="mt-8 text-[40px] leading-[48px] md:text-[48px] md:leading-[56px] font-bold text-foreground">
                  {copy.discount}
                </p>
                <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  {copy.conditions.map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <Check className="size-4 text-primary" aria-hidden />
                      {t}
                    </li>
                  ))}
                </ul>

                <div className="mt-10 grid gap-8 sm:grid-cols-[auto_1fr] sm:items-end">
                  <div>
                    <p className="type-label tracking-[0.08em] text-muted-foreground uppercase">
                      {copy.countdownLabel}
                    </p>
                    <div className="mt-3 flex gap-2 sm:gap-3" aria-live="off">
                      <Segment value={left?.days} digits={3} label={copy.units.days} />
                      <Segment value={left?.hours} digits={2} label={copy.units.hours} />
                      <Segment value={left?.minutes} digits={2} label={copy.units.minutes} />
                    </div>
                  </div>
                  <PlacesBar />
                </div>
              </div>

              {/* stub, separated by a perforated edge */}
              <div className="section-sable relative flex flex-col items-center justify-center gap-6 border-t-2 border-dashed border-border-strong p-8 lg:border-t-0 lg:border-s-2">
                {/* notches */}
                <span
                  aria-hidden
                  className="absolute -top-4 -start-4 hidden size-8 rounded-full border border-border bg-[var(--page)] lg:block"
                />
                <span
                  aria-hidden
                  className="absolute -bottom-4 -start-4 hidden size-8 rounded-full border border-border bg-[var(--page)] lg:block"
                />

                {/* brand pictogram, used as provided: no shimmer or effect */}
                <span className="flex size-36 items-center justify-center rounded-full border border-border bg-card">
                  <Pictogram alt="" aria-hidden size={72} clearSpace={false} />
                </span>
                <Magnetic>
                  <AppLink
                    href={cta.href}
                    data-cta="founders"
                    onClick={() => pushDataLayer("cta_click", { cta: "founders" })}
                    className="type-label inline-flex h-12 items-center rounded-lg bg-primary px-6 whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    {cta.label}
                  </AppLink>
                </Magnetic>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}

function Segment({
  value,
  digits,
  label,
}: {
  value: number | undefined;
  digits: number;
  label: string;
}) {
  const reduce = useReducedMotion();
  const text = value === undefined ? "–".repeat(digits) : String(value).padStart(digits, "0");
  return (
    <div className="text-center">
      <div className="flex gap-1">
        {text.split("").map((d, i) => (
          <span
            key={i}
            className="relative flex h-12 w-8 items-center justify-center overflow-hidden rounded-lg bg-secondary text-2xl font-bold text-foreground ring-1 ring-border sm:h-14 sm:w-10 sm:text-3xl"
          >
            <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-card/80" />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={d}
                initial={reduce ? false : { y: "-100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {d}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </div>
      <p className="type-meta mt-2 tracking-wider text-muted-foreground uppercase">{label}</p>
    </div>
  );
}

function PlacesBar() {
  const reduce = useReducedMotion();
  const taken = founders.placesTotal - founders.placesLeft;
  const label = fill(copy.placesLabel, { n: founders.placesLeft, total: founders.placesTotal });
  return (
    <div>
      <p className="text-sm font-bold text-foreground">{label}</p>
      <div
        className="mt-3 grid grid-cols-[repeat(25,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(50,minmax(0,1fr))]"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={founders.placesTotal}
        aria-valuenow={taken}
        aria-label={label}
      >
        {Array.from({ length: founders.placesTotal }).map((_, i) => (
          <motion.span
            key={i}
            className={cn("h-5 rounded-[3px]", i < taken ? "bg-primary" : "bg-border")}
            initial={reduce ? false : { opacity: 0, scaleY: 0.3 }}
            whileInView={{ opacity: 1, scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.012, duration: 0.3 }}
          />
        ))}
      </div>
    </div>
  );
}
