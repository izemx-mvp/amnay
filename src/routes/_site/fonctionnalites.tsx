import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { AgentsPipeline } from "@/components/blocks/AgentsPipeline";
import { CtaBand } from "@/components/blocks/CtaBand";
import { PageHero } from "@/components/blocks/PageHero";
import { StepsStory } from "@/components/blocks/StepsStory";
import { DemoCta, TrialCta } from "@/components/fx/Cta";
import { GuideStop } from "@/components/layout/GuideBot";
import { ExplodedStack } from "@/components/sections/features/ExplodedStack";
import { SectionHeader } from "@/components/shared/SectionHeader";
import {
  AnalysisRuleMockup,
  BriefMockup,
  IntelligenceMockup,
  LibraryMockup,
  MemoEditorMockup,
  PipelineMockup,
  ScoringMockup,
  TenderSheetMockup,
  WizardMockup,
} from "@/components/sections/features/Mockups";
import { LoopVideo } from "@/components/shared/LoopVideo";
import { agentImage, type AgentKey } from "@/config/images";
import { cta } from "@/content/common";
import { agents } from "@/content/product";
import {
  agentsFull,
  analysisRule,
  dailyBrief,
  deepDiveNav,
  differentiators,
  featuresCta,
  featuresHero,
  featuresMeta,
  intelligence,
  library,
  memo,
  memoPlanNote,
  onboarding,
  pipeline,
  scoring,
  storySection,
  tenderSheet,
} from "@/content/fonctionnalites";
import { scrollToElement } from "@/lib/scroll";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/fonctionnalites")({
  head: () => ({ meta: [{ title: featuresMeta.title }] }),
  component: FeaturesRoute,
});

function FeaturesRoute() {
  return (
    <>
      <PageHero {...featuresHero} aside={<ExplodedStack />}>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <TrialCta surface="features_hero">{cta.trialLong}</TrialCta>
          <DemoCta surface="features_hero">{cta.demo}</DemoCta>
        </div>
      </PageHero>

      <GuideStop id="f-parcours">
        <StepsStory heading={storySection} variant="story" />
      </GuideStop>

      <DeepDiveNav />
      <div data-deepdives>

      <DeepDive
        id={onboarding.id}
        n="A"
        kicker={onboarding.kicker}
        title={onboarding.title}
        body={onboarding.body}
        visual={<WizardMockup />}
      >
        <ol className="mt-6 grid gap-x-6 gap-y-1.5 text-sm text-muted-foreground sm:grid-cols-2">
          {onboarding.steps.map((s, i) => (
            <li key={s.title} className="flex gap-2">
              <span className="text-xs text-accent-ink">{i + 1}.</span>
              {s.title}
            </li>
          ))}
        </ol>
      </DeepDive>
      <DeepDive
        id={dailyBrief.id}
        agent="eclaireur"
        n="B"
        kicker={dailyBrief.kicker}
        title={dailyBrief.title}
        body={dailyBrief.body}
        bullets={dailyBrief.bullets}
        visual={<BriefMockup />}
        reverse
      />
      <DeepDive
        id={scoring.id}
        agent="juge"
        n="C"
        kicker={scoring.kicker}
        title={scoring.title}
        body={scoring.body}
        bullets={[scoring.learnNote]}
        visual={<ScoringMockup />}
      />
      <DeepDive
        id={tenderSheet.id}
        agent="lecteur"
        n="D"
        kicker={tenderSheet.kicker}
        title={tenderSheet.title}
        body={tenderSheet.body}
        visual={<TenderSheetMockup />}
        reverse
        wide
      />
      <DeepDive
        id={analysisRule.id}
        n="E"
        kicker={analysisRule.kicker}
        title={analysisRule.title}
        body={analysisRule.body}
        visual={<AnalysisRuleMockup />}
      />
      <DeepDive
        id={memo.id}
        agent="redacteur"
        n="F"
        kicker={memo.kicker}
        title={memo.title}
        body={memo.body}
        bullets={memo.bullets}
        note={memoPlanNote}
        visual={<MemoEditorMockup />}
        reverse
        wide
      />
      <DeepDive
        id={library.id}
        agent="greffier"
        n="G"
        kicker={library.kicker}
        title={library.title}
        body={library.body}
        bullets={library.bullets}
        visual={<LibraryMockup />}
      />
      <DeepDive
        id={pipeline.id}
        agent="vigie"
        n="H"
        kicker={pipeline.kicker}
        title={pipeline.title}
        body={pipeline.body}
        visual={<PipelineMockup />}
        reverse
      />
      <DeepDive
        id={intelligence.id}
        agent="analyste"
        n="I"
        kicker={intelligence.kicker}
        title={intelligence.title}
        body={intelligence.body}
        visual={<IntelligenceMockup />}
      >
        <dl className="mt-6 divide-y divide-border border-y border-border">
          {intelligence.items.map((it) => (
            <div key={it.title} className="grid gap-1 py-3 sm:grid-cols-[170px_1fr] sm:gap-4">
              <dt className="font-bold text-foreground">{it.title}</dt>
              <dd className="text-sm text-muted-foreground">{it.body}</dd>
            </div>
          ))}
        </dl>
      </DeepDive>

      </div>

      <GuideStop id="agents">
        <AgentsPipeline id={agentsFull.id} heading={agentsFull} variant="full" />
      </GuideStop>

      <GuideStop id="f-differences">
        <Differentiators />
      </GuideStop>

      <GuideStop id="cta">
        <CtaBand
          title={featuresCta.title}
          highlight={featuresCta.highlight}
          surface="features_final"
        />
      </GuideStop>
    </>
  );
}

/** Sticky chip rail: highlights the feature on screen (sliding pill) and shows progress. */
function DeepDiveNav() {
  const [active, setActive] = useState<string | null>(null);
  const rail = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const ids = deepDiveNav.map((d) => d.id);
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
      const box = document.querySelector<HTMLElement>("[data-deepdives]");
      if (box) {
        const r = box.getBoundingClientRect();
        const p = (line - r.top) / r.height;
        setProgress(Math.max(0, Math.min(1, p)));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Chips scroll the page themselves. A plain "#id" link changes the URL, the
  // router reacts and restores the old scroll position: the page stayed stuck.
  const reduce = useReducedMotion();
  const goTo = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    scrollToElement(el, { instant: !!reduce });
    window.history.replaceState(window.history.state, "", `#${id}`);
  };

  // keep the active chip in view on narrow screens. Scroll the rail itself,
  // sideways only: scrollIntoView would also scroll the page and cut short the
  // smooth scroll started by a chip click (the page would stop halfway).
  useEffect(() => {
    const el = rail.current;
    const chip = el?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!el || !chip || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({
      left: chip.offsetLeft - el.clientWidth / 2 + chip.offsetWidth / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <nav
      aria-label={featuresHero.label}
      className="glass sticky top-16 z-30 border-y border-border"
    >
      <ul
        ref={rail}
        className="relative mx-auto flex w-full max-w-7xl gap-1 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:px-6"
      >
        {deepDiveNav.map((d) => {
          const on = d.id === active;
          return (
            <li key={d.id} data-id={d.id} className="relative shrink-0">
              {on && (
                <motion.span
                  layoutId="deepdive-pill"
                  className="absolute inset-0 rounded-lg bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <a
                href={`#${d.id}`}
                onClick={goTo(d.id)}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "type-label relative flex min-h-11 items-center rounded-lg px-3.5 py-1.5 whitespace-nowrap transition-colors",
                  on
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
                )}
              >
                {d.label}
              </a>
            </li>
          );
        })}
      </ul>
      {/* how far through the features you are */}
      <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 bg-transparent">
        <span
          className="block h-full origin-left bg-primary transition-transform duration-150"
          style={{ transform: `scaleX(${progress})` }}
        />
      </span>
    </nav>
  );
}

/** The product screen swings into place in 3D as it scrolls in (CSS only). */
function Mockup3D({ children, fromLeft }: { children: ReactNode; fromLeft: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 55%"] });
  const rotateY = useTransform(scrollYProgress, [0, 1], [fromLeft ? 22 : -22, 0]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [12, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.2, 0.85, 1]);
  return (
    <div ref={ref} className="[perspective:1600px]">
      <motion.div
        className={fromLeft ? "origin-left" : "origin-right"}
        style={reduce ? {} : { rotateY, rotateX, scale, opacity }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** The agent behind a feature, hanging off the bottom corner of its screen. */
function AgentBadge({ agent, side }: { agent: AgentKey; side: "left" | "right" }) {
  const img = agentImage(agent);
  const reduce = useReducedMotion();
  const name = agents.list.find(
    (a) => a.name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase() === agent,
  )?.name;
  if (!img) return null;
  return (
    <motion.div
      className={cn(
        "absolute -bottom-14 z-10 flex flex-col items-center gap-1.5 sm:-bottom-16",
        side === "right" ? "-end-2 sm:-end-4" : "-start-2 sm:-start-4",
      )}
      initial={reduce ? false : { opacity: 0, y: 16, scale: 0.8 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.35 }}
    >
      <motion.div
        className="theme-dark relative size-24 overflow-hidden rounded-full border-2 border-[#95bcff]/40 shadow-elevated sm:size-28"
        animate={reduce ? {} : { y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src={img.src}
          width={img.width}
          height={img.height}
          alt={img.alt}
          loading="lazy"
          decoding="async"
          className="size-full scale-[1.35] object-cover"
        />
        {img.video && <LoopVideo src={img.video.src} className="scale-[1.35]" />}
      </motion.div>
      {name && (
        <span className="type-label rounded-md bg-foreground px-2 py-0.5 text-background shadow-elevated">
          Agent {name}
        </span>
      )}
    </motion.div>
  );
}

type DeepDiveProps = {
  id: string;
  /** Letter shown as a large outlined marker. */
  n: string;
  kicker: string;
  title: string;
  body: string;
  bullets?: readonly string[];
  note?: string;
  visual: ReactNode;
  /** Visual on the left. */
  reverse?: boolean;
  /** Give the visual more room. */
  wide?: boolean;
  /** The agent carrying this feature, shown on the screen's corner. */
  agent?: AgentKey;
  children?: ReactNode;
};

/** One feature: copy on one side, its own product mockup on the other, alternating. */
function DeepDive({
  id,
  n,
  kicker,
  title,
  body,
  bullets,
  note,
  visual,
  reverse,
  wide,
  agent,
  children,
}: DeepDiveProps) {
  return (
    <GuideStop id={id}>
    <section id={id} className="relative scroll-mt-12 py-20 lg:py-28">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16">
        <div className={cn(wide ? "lg:col-span-5" : "lg:col-span-6", reverse && "lg:order-2")}>
          <div className="flex items-center gap-4">
            <span className="text-outline text-6xl leading-none font-bold">{n}</span>
            <span className="section-label">{kicker}</span>
          </div>
          <h2 className="mt-6 h2-display text-foreground">
            {title}
          </h2>
          <p className="mt-5 max-w-xl text-muted-foreground">{body}</p>
          {bullets && (
            <ul className="mt-6 space-y-2.5">
              {bullets.map((b) => (
                <li key={b} className="flex gap-2.5 text-foreground">
                  <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                  {b}
                </li>
              ))}
            </ul>
          )}
          {children}
          {note && <p className="mt-6 text-xs text-accent-ink">{note}</p>}
        </div>
        <div
          className={cn(
            "relative",
            wide ? "lg:col-span-7" : "lg:col-span-6",
            reverse && "lg:order-1",
          )}
        >
          <Mockup3D fromLeft={!!reverse}>
            <div className="relative">
              {visual}
              {agent && <AgentBadge agent={agent} side={reverse ? "left" : "right"} />}
            </div>
          </Mockup3D>
        </div>
      </div>
    </section>
    </GuideStop>
  );
}

/** 8 differentiators as a two-column ledger, under one punchline. */
function Differentiators() {
  return (
    <section className="section-sable relative overflow-hidden py-24 lg:py-32">
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...differentiators} />
        <ol className="mt-14 grid border-t border-border md:grid-cols-2 md:gap-x-12">
          {differentiators.items.map((d, i) => (
            <li key={d.title} className="flex items-baseline gap-5 border-b border-border py-6">
              <span className="text-xs text-accent-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-xl font-bold text-foreground">{d.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <blockquote className="mx-auto mt-20 max-w-4xl text-center h2-display text-foreground">
          <span className="text-primary">«</span> {differentiators.punchline}{" "}
          <span className="text-primary">»</span>
        </blockquote>
      </div>
    </section>
  );
}
