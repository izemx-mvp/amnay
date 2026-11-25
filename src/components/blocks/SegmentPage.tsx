import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { TrialCta } from "@/components/fx/Cta";
import { TypeWriter } from "@/components/fx/TypeWriter";
import { useFinePointer, useLoop } from "@/components/fx/hooks";
import { FloatingPaper } from "@/components/fx/Paper";
import { GuideStop } from "@/components/layout/GuideBot";
import { Hero, type HeroData } from "@/components/sections/Hero";
import { AgentPortrait } from "@/components/shared/AgentPortrait";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { botImages, type AgentKey } from "@/config/images";
import { billing, getPlan } from "@/config/site";
import { cta, sampleDataLabel, trialMicrocopy } from "@/content/common";
import { pickFaq } from "@/content/faq";
import { hero as homeHero } from "@/content/home";
import { segmentPageCopy as copy, type Segment } from "@/content/segments";
import { frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CostComparator } from "./CostComparator";
import { CtaBand } from "./CtaBand";
import { FaqAccordion } from "./FaqAccordion";
import { ProofsBento } from "./ProofsBento";
import { DecideScreen, DetectScreen, ReadScreen, RespondScreen } from "./StepScreens";

const ease = [0.22, 1, 0.36, 1] as const;

/** True when the media query matches (false during SSR and on first paint). */
function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}
const STEP_AGENTS: readonly AgentKey[] = ["eclaireur", "lecteur", "juge", "redacteur"];

/** Ad landing page for one segment: home storyline in the segment's words, one CTA (trial). */
export function SegmentPage({ segment }: { segment: Segment }) {
  const hero: HeroData = {
    ...segment.hero,
    primaryCta: cta.trialLong,
    microcopy: trialMicrocopy,
    ariaLabel: `${segment.hero.windowTitle} — ${sampleDataLabel}`,
    sequence: {
      ...segment.hero.sequence,
      reader: homeHero.sequence.reader,
      scoreLabel: homeHero.sequence.scoreLabel,
      eligible: homeHero.sequence.eligible,
    },
  };

  return (
    <>
      <Hero
        hero={hero}
        marquee={segment.trades}
        marqueeLabel={copy.marqueeLabel}
        surface={`segment_${segment.slug}_hero`}
        windowAside={<HeroAgent segment={segment} />}
      />
      <GuideStop id="s-douleurs">
        <Pains segment={segment} />
      </GuideStop>
      <GuideStop id="s-reponses">
        <Answers segment={segment} />
      </GuideStop>
      <GuideStop id="s-preuves">
        <ProofsBento
          heading={{
            index: "03",
            label: copy.proofsLabel,
            title: copy.proofsTitle,
            highlight: copy.proofsHighlight,
          }}
        />
      </GuideStop>
      <GuideStop id="s-memoire">
        <Memo segment={segment} />
      </GuideStop>
      <GuideStop id="s-calcul">
        <CostComparator
          heading={{
            index: "05",
            label: copy.comparatorLabel,
            title: copy.comparatorTitle,
            highlight: copy.comparatorHighlight,
          }}
        />
      </GuideStop>
      <GuideStop id="s-formule">
        <RecommendedPlan segment={segment} />
      </GuideStop>
      <GuideStop id="s-faq">
        <FaqAccordion
          heading={{
            index: "07",
            label: copy.faqLabel,
            title: copy.faqTitle,
            highlight: copy.faqHighlight,
          }}
          items={pickFaq(segment.faqIds)}
          demo={false}
        />
      </GuideStop>
      <GuideStop id="s-cta">
        <CtaBand
          title={segment.closing.title}
          highlight={segment.closing.highlight}
          secondary={null}
          agent={segment.agent}
          surface={`segment_${segment.slug}_final`}
        />
      </GuideStop>
    </>
  );
}

/* ─────────────────────────── hero: the segment's agent ─────────────────────────── */

/** The segment's agent pops out from behind the window corner, with a caption. */
function HeroAgent({ segment }: { segment: Segment }) {
  const reduce = useReducedMotion();
  return (
    <>
      <FloatingPaper className="-top-6 -right-3 hidden w-20 lg:block" depth={1.4} rotate={{ z: 14 }} delay={0.6} />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-4 z-10 hidden w-[130px] sm:block lg:-left-28 xl:w-[150px]"
        initial={reduce ? false : { opacity: 0, x: 40, y: 20, rotate: 8 }}
        animate={{ opacity: 1, x: 0, y: 0, rotate: -4 }}
        transition={{ delay: 1.1, type: "spring", stiffness: 110, damping: 14 }}
      >
        <motion.div
          animate={reduce ? {} : { y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <AgentPortrait agent={segment.agent} frame="tile" priority />
          <p className="type-meta mt-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-center text-foreground shadow-elevated">
            {segment.agentLine}
          </p>
        </motion.div>
      </motion.div>
    </>
  );
}

/* ─────────────────────────── pains: papers on the desk ─────────────────────────── */

const SHEET_POSE = [
  { r: -9, x: -40, y: 50 },
  { r: 6, x: 0, y: -10 },
  { r: -4, x: 40, y: 70 },
];

/**
 * Each pain is a sheet dropped on a desk. Scrolling straightens the pile
 * (the problems get sorted), a post-it carries the number.
 */
function Pains({ segment }: { segment: Segment }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 20 });
  const wide = useMedia("(min-width: 768px)");
  return (
    <section className="section-sable relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            index="01"
            label={copy.painsLabel}
            title={copy.painsTitle}
            highlight={copy.painsHighlight}
          />
          <p className="hidden rotate-[-4deg] font-bold text-primary md:block">{copy.painsNote} ↓</p>
        </div>
        <ol ref={ref} className="mt-16 grid gap-8 [perspective:1400px] md:grid-cols-3 md:gap-6">
          {segment.pains.map((pain, i) => (
            <Sheet key={pain.title} index={i} progress={reduce ? null : p} amount={wide ? 1 : 0.3} {...pain} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Sheet({
  index,
  title,
  body,
  progress,
  amount,
}: {
  index: number;
  title: string;
  body: string;
  progress: MotionValue<number> | null;
  /** How scattered the sheet starts (1 on desktop, less on phones). */
  amount: number;
}) {
  const base = SHEET_POSE[index % SHEET_POSE.length]!;
  const pose = { r: base.r * amount, x: base.x * amount, y: base.y * amount };
  const fallback = useMotionValue(1);
  const pr = progress ?? fallback;
  const rotate = useTransform(pr, [0, 1], [pose.r, pose.r / 4]);
  const x = useTransform(pr, [0, 1], [pose.x, 0]);
  const y = useTransform(pr, [0, 1], [pose.y, 0]);
  const rotateX = useTransform(pr, [0, 1], [35 * amount, 0]);
  return (
    <motion.li style={{ rotate, x, y, rotateX }} className="relative origin-bottom">
      <div className="relative overflow-hidden rounded-md bg-[#ffffff] px-7 pt-14 pb-9 shadow-[0_30px_50px_-30px_rgba(0,38, 62,0.45),0_2px_6px_rgba(0,38, 62,0.08)]">
        {/* ruled lines + margin */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, rgba(44,86, 151,0.10) 27px, rgba(44,86, 151,0.10) 28px)",
          }}
        />
        <span aria-hidden className="absolute inset-y-0 left-5 w-px bg-primary/20" />
        {/* folded corner */}
        <span
          aria-hidden
          className="absolute top-0 right-0 size-8 bg-gradient-to-bl from-[#e5edf7] from-50% to-[#d6e1ef] to-50% shadow-[-2px_2px_4px_rgba(0,38, 62,0.12)]"
        />
        <h3 className="h3-card relative text-foreground">{title}</h3>
        <p className="relative mt-3 leading-[28px] text-muted-foreground">{body}</p>
      </div>
      {/* post-it with the number */}
      <span
        className="absolute -top-5 left-6 flex size-16 rotate-[-6deg] items-center justify-center bg-primary text-2xl font-bold text-primary-foreground shadow-elevated"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 82%, 82% 100%, 0 100%)" }}
      >
        {String(index + 1).padStart(2, "0")}
      </span>
    </motion.li>
  );
}

/* ─────────────────────────── answers: scroll-driven steps ─────────────────────────── */

/**
 * The four steps scroll by on the left; the sticky screen on the right swings
 * to the matching product view, with the agent doing that step.
 */
function Answers({ segment }: { segment: Segment }) {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);
  const reduce = useReducedMotion();
  const screens = [
    <DetectScreen key="d" active={run} rows={segment.hero.rows} />,
    <ReadScreen key="r" active={run} />,
    <DecideScreen key="j" active={run} />,
    <RespondScreen key="w" active={run} />,
  ];
  return (
    <section className="relative py-24 lg:py-32">
      <div ref={ref} className="mx-auto grid w-full max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader
            index="02"
            label={copy.answersLabel}
            title={copy.answersTitle}
            highlight={copy.answersHighlight}
          />
          <ol className="relative mt-12 ps-10">
            {/* progress rail */}
            <span aria-hidden className="absolute inset-y-3 start-[11px] w-px bg-border" />
            <motion.span
              aria-hidden
              className="absolute top-3 start-[11px] w-px origin-top bg-primary"
              animate={{ height: `calc(${(active / (segment.answers.length - 1)) * 100}% - 24px)` }}
              transition={{ type: "spring", stiffness: 120, damping: 22 }}
            />
            {segment.answers.map((a, i) => (
              <AnswerStep
                key={a.step}
                index={i}
                active={active === i}
                done={i < active}
                onActive={() => setActive(i)}
                {...a}
              />
            ))}
          </ol>
        </div>
        <div className="hidden lg:col-span-7 lg:block">
          <div className="sticky top-28 [perspective:1600px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -24, x: 40, scale: 0.94 }}
                animate={{ opacity: 1, rotateY: -6, x: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, rotateY: 18, x: -30, scale: 0.96 }}
                transition={{ duration: 0.45, ease }}
                className="relative [transform-style:preserve-3d]"
              >
                {screens[active]}
              </motion.div>
            </AnimatePresence>
            <AgentPortrait
              agent={STEP_AGENTS[active] ?? "eclaireur"}
              frame="tile"
              className="absolute -right-6 -bottom-14 w-32 rotate-[5deg] xl:w-36"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function AnswerStep({
  index,
  step,
  title,
  body,
  active,
  done,
  onActive,
}: {
  index: number;
  step: string;
  title: string;
  body: string;
  active: boolean;
  done: boolean;
  onActive: () => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onActive();
  }, [inView, onActive]);
  return (
    <li
      ref={ref}
      className={cn(
        "relative py-6 transition-opacity duration-500 lg:flex lg:min-h-[34vh] lg:flex-col lg:justify-center",
        active ? "opacity-100" : "lg:opacity-40",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-7 -start-10 flex size-6 items-center justify-center rounded-full border-2 text-[10px] font-bold transition-colors lg:top-1/2 lg:-mt-3",
          active || done
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-background text-muted-foreground",
        )}
      >
        {done ? <Check className="size-3" /> : index + 1}
      </span>
      <p className="text-xs tracking-[0.14em] text-accent-ink uppercase">{step}</p>
      <h3 className="mt-2 h3-card text-foreground">{title}</h3>
      <p className="mt-2 leading-relaxed text-muted-foreground">{body}</p>
    </li>
  );
}

/* ─────────────────────────── memo: from won mémoire to new draft ─────────────────────────── */

/**
 * A won mémoire (tilted paper) feeds the editor: highlighted lines travel
 * along a dashed path into the draft that types itself.
 */
function Memo({ segment }: { segment: Segment }) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotY = useTransform(scrollYProgress, [0, 1], [-22, -4]);
  const paperX = useTransform(scrollYProgress, [0, 1], [-60, 0]);
  const lg = useMedia("(min-width: 1024px)");
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div
        ref={ref}
        className="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-4">
          <SectionHeader
            index="04"
            label={copy.memoLabel}
            title={copy.memoTitle}
            highlight={copy.memoHighlight}
          >
            <p className="mt-6 max-w-md text-muted-foreground">{copy.memoBody}</p>
          </SectionHeader>
        </div>
        <div className="relative min-w-0 lg:col-span-8 lg:ps-28 [perspective:1600px]">
          {/* the won mémoire */}
          <motion.div
            aria-hidden
            style={reduce ? {} : { x: paperX }}
            className="absolute top-1/2 -left-8 z-10 hidden w-32 -translate-y-1/2 rotate-[-10deg] rounded-md bg-[#ffffff] p-3 shadow-elevated lg:block"
          >
            <p className="text-[10px] leading-tight text-accent-ink">{copy.memoSource}</p>
            <div className="mt-3 space-y-1.5">
              {[92, 100, 70, 96, 60, 88, 74, 90].map((w, i) => (
                <span
                  key={i}
                  className={cn(
                    "block h-1 rounded-full",
                    i === 2 || i === 3 || i === 6 ? "animate-pulse bg-primary/60" : "bg-foreground/12",
                  )}
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
            <span className="absolute -right-3 -bottom-3 rounded-full bg-success px-2 py-0.5 text-[10px] font-bold text-white">
              Gagné
            </span>
          </motion.div>
          <motion.div style={reduce || !lg ? {} : { rotateY: rotY }} className="relative min-w-0">
            <ProductFrame title={`app.amnay — ${copy.memoLabel}`} meta={<SampleTag />}>
              <div className="grid sm:grid-cols-[0.8fr_1.4fr]">
                <div className="border-b border-border/60 p-5 sm:border-e sm:border-b-0">
                  <p className="text-xs tracking-wider text-muted-foreground uppercase">Plan · critères du CPS</p>
                  <ol className="mt-4 space-y-2 text-sm">
                    {["1. Compréhension", "2. Méthodologie", segment.memo.section, "4. Planning", "5. Références"].map((t) => (
                      <li
                        key={t}
                        className={cn(
                          "truncate rounded-md px-2 py-1",
                          t === segment.memo.section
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
                    {copy.memoAgent}
                  </p>
                  <h4 className="mt-3 text-lg font-bold text-foreground">{segment.memo.section}</h4>
                  <p className="mt-2 min-h-[7.5em] text-sm leading-relaxed text-muted-foreground">
                    <TypeWriter text={segment.memo.text} active={run} speed={24} />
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

/* ─────────────────────────── recommended plan: a pass ─────────────────────────── */

/** The recommended plan(s) as tilting passes, the thumbs-up bot beside them. */
function RecommendedPlan({ segment }: { segment: Segment }) {
  const plans = segment.recommendedPlans.map(getPlan);
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader
            index="06"
            label={copy.planLabel}
            title={copy.planTitle}
            highlight={copy.planHighlight}
          >
            <p className="mt-6 max-w-md text-muted-foreground">{segment.planReason}</p>
          </SectionHeader>
          <div className="mt-8">
            <TrialCta surface={`segment_${segment.slug}_plan`}>{cta.trialLong}</TrialCta>
            <p className="mt-3 text-xs text-muted-foreground">{trialMicrocopy}</p>
          </div>
        </div>
        <div className="relative flex flex-col items-center gap-6 [perspective:1400px] sm:flex-row sm:justify-center lg:col-span-7">
          {plans.map((p, i) => (
            <PlanPass
              key={p.id}
              name={p.name}
              price={frNumber(Math.round(p.yearly / 12))}
              highlight={i === 0}
              index={i}
              single={plans.length === 1}
            />
          ))}
          <motion.img
            src={botImages.pouce.src}
            alt=""
            width={botImages.pouce.width}
            height={botImages.pouce.height}
            loading="lazy"
            className="mask-radial-soft pointer-events-none absolute -right-2 -bottom-16 hidden w-40 mix-blend-multiply lg:block"
            initial={reduce ? false : { opacity: 0, y: 30, rotate: 10 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, type: "spring", stiffness: 120, damping: 14 }}
          />
        </div>
      </div>
    </section>
  );
}

function PlanPass({
  name,
  price,
  highlight,
  index,
  single,
}: {
  name: string;
  price: string;
  highlight: boolean;
  index: number;
  single: boolean;
}) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 160, damping: 18 });
  const ry = useSpring(0, { stiffness: 160, damping: 18 });
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 20);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 16);
  };
  const tilt = single ? -4 : index === 0 ? -5 : 4;
  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry }}
      initial={reduce ? false : { opacity: 0, y: 50, rotate: tilt * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 90, damping: 15, delay: index * 0.12 }}
      className={cn(
        "relative w-full max-w-[300px] overflow-hidden rounded-3xl p-7 shadow-elevated",
        highlight ? "theme-dark border border-border bg-background" : "border border-border bg-card",
        single && "max-w-[340px]",
      )}
    >
      {highlight && (
        <span
          aria-hidden
          className="absolute -top-16 -right-16 size-44 rounded-full bg-primary/30 blur-3xl"
        />
      )}
      <p className="section-label relative text-muted-foreground">{copy.planTicket}</p>
      <p className="relative mt-5 text-4xl font-bold text-foreground">{name}</p>
      <div aria-hidden className="relative my-6 border-t-2 border-dashed border-border" />
      <p className="relative text-sm text-muted-foreground">
        <span className="text-3xl font-bold text-primary">{price}</span> {billing.currencyLabel}
        {copy.planPerMonth}
      </p>
      {/* chip */}
      <span
        aria-hidden
        className="absolute top-7 right-7 h-7 w-10 rounded-md bg-gradient-to-br from-[#d3deec] to-[#8fa4c2] opacity-90"
      />
    </motion.div>
  );
}
