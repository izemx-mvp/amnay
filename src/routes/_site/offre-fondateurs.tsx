import { useEffect, useRef, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  CalendarCheck,
  FileText,
  KeyRound,
  Landmark,
  Lock,
  MessageSquareQuote,
  Percent,
  Users,
} from "lucide-react";
import { CtaBand } from "@/components/blocks/CtaBand";
import { FaqAccordion } from "@/components/blocks/FaqAccordion";
import { FoundersPass } from "@/components/blocks/FoundersPass";
import { PageHero } from "@/components/blocks/PageHero";
import { useFinePointer } from "@/components/fx/hooks";
import { GuideStop } from "@/components/layout/GuideBot";
import { Reveal } from "@/components/shared/Reveal";
import { SceneImage } from "@/components/shared/Mascot";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { mascotsOnLight, sceneImages } from "@/config/images";
import { billing, founderPrice, founders, plans } from "@/config/site";
import { foundersPassCopy } from "@/content/blocks";
import {
  foundersConditions as cond,
  foundersCta,
  foundersFaq,
  foundersHero,
  foundersMeta,
  foundersPrices as prices,
  foundersSeats as seats,
  foundersSteps,
} from "@/content/fondateurs";
import { fill, frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/offre-fondateurs")({
  head: () => ({ meta: [{ title: foundersMeta.title }] }),
  component: FoundersRoute,
});

function FoundersRoute() {
  return (
    <>
      <PageHero
        {...foundersHero}
        className="pb-12 lg:pb-16"
        aside={
          mascotsOnLight && (
            <TiltOnPointer>
              <SceneImage
                image={sceneImages.fondateurs}
                fade
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="mx-auto w-full max-w-xl lg:max-w-none"
              />
            </TiltOnPointer>
          )
        }
      />
      <GuideStop id="o-pass">
        <FoundersPass flush cta={{ label: foundersPassCopy.cta, href: foundersCta.href }} />
      </GuideStop>
      <GuideStop id="o-places">
        <Seats />
      </GuideStop>
      <GuideStop id="o-conditions">
        <Conditions />
      </GuideStop>
      <GuideStop id="o-prix">
        <Prices />
      </GuideStop>
      <GuideStop id="o-etapes">
        <Steps />
      </GuideStop>
      <GuideStop id="o-faq">
        <FaqAccordion heading={foundersFaq} items={foundersFaq.items} demo={false} />
      </GuideStop>
      <GuideStop id="o-cta">
        <CtaBand
          title={foundersCta.title}
          highlight={foundersCta.highlight}
          trial={false}
          secondary={{ label: foundersCta.cta, href: foundersCta.href }}
          note={`${cond.deadlineLabel} ${cond.deadline} · ${cond.placesNote}`}
          surface="founders_final"
        />
      </GuideStop>
    </>
  );
}

/* ─────────────────────────── hero tilt ─────────────────────────── */

/** The founder scene leans gently toward the cursor (desktop only). */
function TiltOnPointer({ children }: { children: ReactNode }) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-1, 1], [-7, 7]), { stiffness: 70, damping: 16 });
  const rotateX = useSpring(useTransform(py, [-1, 1], [6, -6]), { stiffness: 70, damping: 16 });
  useEffect(() => {
    if (!fine || reduce) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      px.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.2))));
      py.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.2))));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, reduce, px, py]);
  return (
    <div ref={ref} className="[perspective:1200px]">
      <motion.div style={fine && !reduce ? { rotateX, rotateY } : {}}>{children}</motion.div>
    </div>
  );
}

/* ─────────────────────────── 00 · the 50 seats ─────────────────────────── */

/**
 * Fifty seats, one per company. Taken seats fill in (from config), the next
 * free one pulses: that is the visitor's.
 */
function Seats() {
  const reduce = useReducedMotion();
  const taken = founders.placesTotal - founders.placesLeft;
  const cols = 10;
  return (
    <section className="relative overflow-hidden py-24 lg:py-28">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader {...seats}>
            <p className="mt-6 max-w-md text-sm text-muted-foreground">{seats.note}</p>
          </SectionHeader>
          <ul className="mt-8 flex flex-wrap gap-5 text-sm text-foreground">
            <li className="flex items-center gap-2">
              <Seat state="free" />
              {seats.legend.free}
            </li>
            <li className="flex items-center gap-2">
              <Seat state="taken" />
              {seats.legend.taken}
            </li>
            <li className="flex items-center gap-2">
              <Seat state="yours" />
              {seats.legend.yours}
            </li>
          </ul>
        </div>
        <div className="lg:col-span-7 [perspective:1400px]">
          <motion.ol
            aria-label={`${founders.placesLeft} / ${founders.placesTotal}`}
            className="mx-auto grid max-w-[560px] gap-2 rounded-3xl border border-border bg-card p-5 shadow-elevated sm:gap-3 sm:p-7"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            initial={reduce ? false : { rotateX: 28, opacity: 0, y: 30 }}
            whileInView={{ rotateX: 14, opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {Array.from({ length: founders.placesTotal }).map((_, i) => {
              const state = i < taken ? "taken" : i === taken ? "yours" : "free";
              const row = Math.floor(i / cols);
              const col = i % cols;
              return (
                <motion.li
                  key={i}
                  title={`${seats.seatPrefix} ${String(i + 1).padStart(2, "0")}`}
                  className="relative flex justify-center"
                  initial={reduce ? false : { opacity: 0, y: -14, scale: 0.6 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + (row + col) * 0.035, type: "spring", stiffness: 300, damping: 18 }}
                >
                  <Seat state={state} big />
                  {state === "yours" && (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-primary-foreground shadow-elevated">
                      {seats.seatPrefix} {String(i + 1).padStart(2, "0")}
                    </span>
                  )}
                </motion.li>
              );
            })}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}

function Seat({ state, big = false }: { state: "free" | "taken" | "yours"; big?: boolean }) {
  const reduce = useReducedMotion();
  const tone =
    state === "taken"
      ? "border-foreground/70 bg-foreground/70"
      : state === "yours"
        ? "border-primary bg-primary"
        : "border-border-strong/60 bg-transparent";
  return (
    <span aria-hidden className={cn("relative inline-flex flex-col items-center", big ? "w-full max-w-9" : "w-5")}>
      {state === "yours" && !reduce && (
        <span className="absolute -inset-1.5 animate-ping rounded-lg bg-primary/30 [animation-duration:1.8s]" />
      )}
      {/* backrest */}
      <span className={cn("relative block w-full rounded-t-md border-2", tone, big ? "h-4 sm:h-5" : "h-3")} />
      {/* seat */}
      <span className={cn("relative -mt-0.5 block w-[115%] rounded-sm border-2", tone, big ? "h-2" : "h-1.5")} />
    </span>
  );
}

/* ─────────────────────────── 01 · the balance ─────────────────────────── */

const GET_ICONS = [Percent, Lock, Users];
const GIVE_ICONS = [MessageSquareQuote, FileText];

/** A balance: what you get outweighs what you give, the beam tips as you scroll. */
function Conditions() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const tilt = useSpring(useTransform(scrollYProgress, [0, 1], [0, -9]), { stiffness: 60, damping: 12 });
  const counter = useTransform(tilt, (v) => -v);
  const pans = [
    { label: cond.getLabel, icons: GET_ICONS, tone: "bg-success/12 text-success", side: "left" as const },
    { label: cond.giveLabel, icons: GIVE_ICONS, tone: "bg-primary/10 text-primary", side: "right" as const },
  ];
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...cond} />

        {/* the balance */}
        <div ref={ref} aria-hidden className="relative mx-auto mt-16 h-[240px] max-w-[640px] sm:h-[270px]">
          {/* post + base */}
          <span className="absolute top-6 bottom-6 left-1/2 w-2 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#7c9bcc] to-[#2c4e85]" />
          <span className="absolute bottom-2 left-1/2 h-5 w-40 -translate-x-1/2 rounded-[50%] bg-[#2c4e85]" />
          <span className="absolute top-3 left-1/2 size-6 -translate-x-1/2 rounded-full border-4 border-[#2c4e85] bg-[#a9c1e3]" />
          {/* beam */}
          <motion.div
            className="absolute top-5 left-[19%] right-[19%] h-2 rounded-full sm:left-[6%] sm:right-[6%] bg-gradient-to-r from-[#5b7fb8] via-[#a9c1e3] to-[#5b7fb8]"
            style={reduce ? { rotate: -6 } : { rotate: tilt }}
          >
            {pans.map((p) => (
              <motion.div
                key={p.side}
                className={cn("absolute top-1 flex w-28 -translate-x-1/2 flex-col items-center sm:w-44", p.side === "left" ? "left-0" : "left-full")}
                style={reduce ? { rotate: 6 } : { rotate: counter }}
              >
                {/* strings */}
                <svg viewBox="0 0 100 80" className="h-16 w-full sm:h-20" preserveAspectRatio="none">
                  <path d="M50 0 L10 80 M50 0 L90 80" stroke="#2c4e85" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke" />
                </svg>
                {/* tokens on the pan */}
                <div className="-mb-1 flex items-end justify-center gap-1">
                  {p.icons.map((Icon, i) => (
                    <motion.span
                      key={i}
                      className={cn("inline-flex size-8 items-center justify-center rounded-full border border-border bg-card shadow-sm sm:size-10", p.tone)}
                      initial={reduce ? false : { y: -60, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + i * 0.15 + (p.side === "right" ? 0.5 : 0), type: "spring", stiffness: 260, damping: 14 }}
                    >
                      <Icon className="size-4" />
                    </motion.span>
                  ))}
                </div>
                {/* pan */}
                <span className="block h-4 w-full rounded-b-full bg-gradient-to-b from-[#a9c1e3] to-[#3f64a0] shadow-[0_8px_16px_-8px_rgba(0,38, 62,0.5)]" />
                <span className="mt-2 text-xs font-bold tracking-[0.12em] text-foreground uppercase">{p.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* the lists */}
        <div className="mt-12 grid gap-0 border-t border-border lg:grid-cols-[1.4fr_1fr]">
          <ul className="divide-y divide-border lg:border-e lg:pe-10">
            {cond.get.map((g, i) => {
              const Icon = GET_ICONS[i] ?? ArrowUp;
              return (
                <li key={g.title} className="flex gap-5 py-7">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div>
                    <h3 className="h3-card text-foreground">{g.title}</h3>
                    <p className="mt-1 text-muted-foreground">{g.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="lg:ps-10">
            <p className="section-label pt-7 text-muted-foreground">{cond.giveLabel}</p>
            <ul className="divide-y divide-border">
              {cond.give.map((g, i) => {
                const Icon = GIVE_ICONS[i] ?? ArrowDown;
                return (
                  <li key={g.title} className="flex gap-5 py-7">
                    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-xl font-bold text-foreground">{g.title}</h3>
                      <p className="mt-1 text-muted-foreground">{g.body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 rounded-xl border border-primary bg-card p-5 text-sm text-foreground">
              {cond.deadlineLabel} <span className="font-bold text-accent-ink">{cond.deadline}</span>
              <br />
              <span className="text-xs text-muted-foreground">{cond.placesNote}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 02 · prices ─────────────────────────── */

/** Counts down from the public price to the founder price once in view. */
function CountDown({ from, to }: { from: number; to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduce) return;
    const c = animate(from, to, {
      duration: 1.3,
      delay: 0.5,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = frNumber(Math.round(v / 10) * 10);
      },
      onComplete: () => {
        el.textContent = frNumber(to);
      },
    });
    return () => c.stop();
  }, [inView, reduce, from, to]);
  return (
    <span ref={ref} className="tabular-nums">
      {frNumber(to)}
    </span>
  );
}

/** Public price struck through, founder price counting down, the 30 % breaking off. */
function Prices() {
  const reduce = useReducedMotion();
  const keep = 1 - founders.discount;
  const pct = `${Math.round(founders.discount * 100)} %`;
  return (
    <section className="section-sable relative overflow-hidden py-24 lg:py-32">
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...prices} />
        <ol className="mt-14 divide-y divide-border border-y border-border">
          {plans.map((plan, i) => {
            const fp = founderPrice(plan);
            return (
              <li key={plan.id}>
                <Reveal
                  delay={i * 0.08}
                  className="grid items-baseline gap-4 py-8 md:grid-cols-[1fr_1.2fr_1.6fr_auto]"
                >
                  <div>
                    <p className="text-3xl font-bold text-foreground">{plan.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{plan.target}</p>
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                      {prices.publicLabel}
                    </p>
                    <p className="relative mt-1 inline-block text-muted-foreground">
                      {frNumber(plan.yearly)} {billing.currencyLabel}
                      <motion.span
                        aria-hidden
                        className="absolute top-1/2 -left-1 -right-1 h-0.5 origin-left -rotate-6 rounded-full bg-destructive/80"
                        initial={reduce ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
                      />
                    </p>
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.14em] text-accent-ink uppercase">
                      {prices.founderLabel}
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-4xl font-bold",
                        plan.highlighted ? "text-primary" : "text-foreground",
                      )}
                    >
                      <CountDown from={plan.yearly} to={fp} />{" "}
                      <span className="text-sm font-normal text-muted-foreground">
                        {billing.currencyLabel}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {fill(prices.perMonthLabel, { n: frNumber(Math.round(fp / 12)) })}
                    </p>
                  </div>
                  <div className="md:text-end">
                    <motion.span
                      className="inline-flex rounded-full bg-success/12 px-3 py-1 text-xs text-success"
                      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 1.6, type: "spring", stiffness: 300, damping: 14 }}
                    >
                      {fill(prices.savingLabel, { n: frNumber(plan.yearly - fp) })}
                    </motion.span>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {fill(prices.lockedLabel, { n: founders.priceLockYears })}
                    </p>
                  </div>
                  {/* the bar: the discount breaks off and falls */}
                  <div aria-hidden className="relative mt-2 flex h-2 md:col-span-4">
                    <span
                      className={cn("h-full rounded-s-full", plan.highlighted ? "bg-primary" : "bg-foreground/60")}
                      style={{ width: `${keep * 100}%` }}
                    />
                    <motion.span
                      className="relative h-full rounded-e-full border-2 border-dashed border-destructive/50 bg-destructive/15"
                      style={{ width: `${founders.discount * 100}%` }}
                      initial={reduce ? false : { y: 0, rotate: 0, opacity: 1 }}
                      whileInView={reduce ? {} : { y: 12, rotate: 1.2, opacity: 0.6 }}
                      viewport={{ once: true }}
                      transition={{ delay: 1 + i * 0.1, type: "spring", stiffness: 120, damping: 9 }}
                    >
                      <span className="absolute -top-6 right-0 text-xs font-bold text-destructive">
                        {fill(prices.cutLabel, { p: pct })}
                      </span>
                    </motion.span>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ─────────────────────────── 03 · steps ─────────────────────────── */

const STEP_ICONS = [CalendarCheck, Landmark, KeyRound];

/** Démo → virement → activation: the rail fills with the scroll, a dot travels it. */
function Steps() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 45%"] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  const dotLeft = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...foundersSteps} />
        <ol ref={ref} className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          <span aria-hidden className="absolute top-8 right-[16%] left-[16%] hidden h-0.5 rounded-full bg-border md:block">
            <motion.span
              className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-gradient-to-r from-primary to-success"
              style={reduce ? {} : { scaleX: p }}
            />
            {!reduce && (
              <motion.span
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_0_6px_rgba(44,86, 151,0.18)]"
                style={{ left: dotLeft }}
              />
            )}
          </span>
          {foundersSteps.steps.map((s, i) => {
            const Icon = STEP_ICONS[i] ?? CalendarCheck;
            return (
              <motion.li
                key={s.title}
                className="relative md:text-center"
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
              >
                <span className="relative z-10 flex size-16 items-center justify-center rounded-2xl bg-card text-primary shadow-elevated ring-1 ring-border md:mx-auto">
                  <Icon className="size-6" aria-hidden />
                  <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-6 h3-card text-foreground">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-muted-foreground">{s.body}</p>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
