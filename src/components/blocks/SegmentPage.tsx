import type { PointerEvent as ReactPointerEvent } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { TrialCta } from "@/components/fx/Cta";
import { useFinePointer } from "@/components/fx/hooks";
import { FloatingPaper } from "@/components/fx/Paper";
import { GuideStop } from "@/components/layout/GuideBot";
import { Hero, type HeroData } from "@/components/sections/Hero";
import { SegmentSectionView } from "@/components/segments";
import { guideIdOf } from "@/components/segments/utils";
import { AgentPortrait } from "@/components/shared/AgentPortrait";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { botImages } from "@/config/images";
import { billing, getPlan } from "@/config/site";
import { cta, sampleDataLabel, trialMicrocopy } from "@/content/common";
import { pickFaq } from "@/content/faq";
import { hero as homeHero } from "@/content/home";
import { segmentPageCopy as copy, type Segment } from "@/content/segments";
import { frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CtaBand } from "./CtaBand";
import { FaqAccordion } from "./FaqAccordion";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Ad landing page for one segment. A shared frame (hero, recommended plan,
 * FAQ, final CTA) around the field's own signature sections, listed in
 * `segment.sections` and drawn by components/segments.
 */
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
  const n = segment.sections.length;

  return (
    <>
      <Hero
        hero={hero}
        marquee={segment.trades}
        marqueeLabel={copy.marqueeLabel}
        surface={`segment_${segment.slug}_hero`}
        windowAside={<HeroAgent segment={segment} />}
      />
      {segment.sections.map((section, i) => (
        <GuideStop key={section.key} id={guideIdOf(section)}>
          <SegmentSectionView section={section} index={pad(i + 1)} />
        </GuideStop>
      ))}
      <GuideStop id="s-formule">
        <RecommendedPlan segment={segment} index={pad(n + 1)} />
      </GuideStop>
      <GuideStop id="s-faq">
        <FaqAccordion
          heading={{
            index: pad(n + 2),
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
      <FloatingPaper
        className="-top-6 -right-3 hidden w-20 lg:block"
        depth={1.4}
        rotate={{ z: 14 }}
        delay={0.6}
      />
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

/* ─────────────────────────── recommended plan: a pass ─────────────────────────── */

/** The recommended plan(s) as tilting passes, the thumbs-up bot beside them. */
function RecommendedPlan({ segment, index }: { segment: Segment; index: string }) {
  const plans = segment.recommendedPlans.map(getPlan);
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader
            index={index}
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
        highlight
          ? "theme-dark border border-border bg-background"
          : "border border-border bg-card",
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
