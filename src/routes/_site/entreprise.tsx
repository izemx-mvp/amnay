import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Check, Cloud, Server } from "lucide-react";
import { ContactForm } from "@/components/blocks/ContactForm";
import { PageHero } from "@/components/blocks/PageHero";
import { DemoCta } from "@/components/fx/Cta";
import { useFinePointer } from "@/components/fx/hooks";
import { GuideStop } from "@/components/layout/GuideBot";
import { Vault, type VaultMode } from "@/components/sections/enterprise/Vault";
import { AgentPortrait } from "@/components/shared/AgentPortrait";
import { SectionHeader } from "@/components/shared/SectionHeader";
import {
  comparison,
  contactSection,
  enterpriseHero,
  enterpriseMeta,
  enterprisePricing as pricing,
  modes,
  whyPrice,
} from "@/content/entreprise";
import { frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/entreprise")({
  head: () => ({ meta: [{ title: enterpriseMeta.title }] }),
  component: EnterpriseRoute,
});

const vaultLabels = {
  boundary: enterpriseHero.boundaryLabel,
  cloud: enterpriseHero.cloudLabel,
  inbound: enterpriseHero.inboundLabel,
  stay: enterpriseHero.stayLabel,
};

function EnterpriseRoute() {
  return (
    <>
      <PageHero
        {...enterpriseHero}
        aside={<Vault mode="connecte" level={2} labels={vaultLabels} className="lg:-mt-6" />}
      >
        <div className="mt-9">
          <DemoCta surface="enterprise_hero" href={enterpriseHero.ctaHref}>
            {enterpriseHero.cta}
          </DemoCta>
        </div>
      </PageHero>
      <GuideStop id="e-comparaison">
        <Comparison />
      </GuideStop>
      <GuideStop id="e-modes">
        <Modes />
      </GuideStop>
      <GuideStop id="e-prix">
        <Pricing />
      </GuideStop>
      <GuideStop id="e-pourquoi">
        <WhyPrice />
      </GuideStop>
      <GuideStop id="e-contact">
        <Contact />
      </GuideStop>
    </>
  );
}

/* ───────────────────────── 01 · SaaS ⇄ chez vous ───────────────────────── */

/**
 * One switch, eight answers: flip between SaaS and self-hosted and every row
 * re-types itself. On desktop both answers stay visible (the inactive one
 * dimmed), so nothing is hidden behind the toggle.
 */
function Comparison() {
  const [self, setSelf] = useState(true);
  const reduce = useReducedMotion();
  const opts = [
    { on: false, label: comparison.saasShort, icon: Cloud },
    { on: true, label: comparison.selfShort, icon: Server },
  ];
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeader {...comparison} />
          <div
            role="radiogroup"
            aria-label={comparison.title}
            className="relative mt-10 inline-flex rounded-full border border-border bg-secondary p-1"
          >
            {opts.map((o) => (
              <button
                key={o.label}
                type="button"
                role="radio"
                aria-checked={self === o.on}
                onClick={() => setSelf(o.on)}
                className={cn(
                  "relative z-10 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm transition-colors",
                  self === o.on ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {self === o.on && (
                  <motion.span
                    layoutId="cmp-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-primary shadow-elevated"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <o.icon className="size-4" aria-hidden />
                {o.label}
              </button>
            ))}
          </div>
          <div className="relative mt-12 hidden max-w-[260px] lg:block">
            <AgentPortrait
              agent={self ? "greffier" : "eclaireur"}
              frame="tile"
              className="rotate-[-3deg]"
            />
          </div>
        </div>

        <dl className="lg:col-span-8 lg:pt-4">
          {comparison.rows.map((r, i) => (
            <motion.div
              key={r.label}
              className="group grid gap-x-8 gap-y-1 border-b border-border py-5 first:border-t sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
              initial={reduce ? false : { opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <dt className="flex items-baseline gap-3 text-muted-foreground">
                <span className="type-meta tabular-nums text-accent-ink">{String(i + 1).padStart(2, "0")}</span>
                {r.label}
              </dt>
              <dd className="relative min-h-[1.6em] text-foreground">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={self ? "self" : "saas"}
                    className={cn("block", self && "font-bold")}
                    initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(6px)" }}
                    transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.03 }}
                  >
                    {self ? r.self : r.saas}
                  </motion.span>
                </AnimatePresence>
                <span className="mt-1 hidden text-xs text-muted-foreground/80 lg:block">
                  {self ? comparison.saasShort : comparison.selfShort} : {self ? r.saas : r.self}
                </span>
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ───────────────────────── 02 · Trois modes ───────────────────────── */

/** Pick a mode: the vault on the right rebuilds itself (rings, links, GPU box). */
function Modes() {
  const [active, setActive] = useState(0);
  const m = modes.items[active]!;
  return (
    <section className="section-sable relative overflow-hidden py-24 lg:py-32">
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...modes} />
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          <div role="tablist" aria-label={modes.title} className="space-y-3 lg:col-span-5">
            {modes.items.map((it, i) => {
              const on = i === active;
              return (
                <button
                  key={it.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="modes-panel"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    "relative block w-full rounded-2xl px-5 py-5 text-start transition-colors",
                    on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="mode-bg"
                      className="absolute inset-0 -z-0 rounded-2xl border border-border bg-card shadow-elevated"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span className="relative flex items-center gap-4">
                    <span className="flex items-end gap-0.5" aria-hidden>
                      {[1, 2, 3].map((l) => (
                        <motion.span
                          key={l}
                          className="w-1.5 rounded-sm"
                          animate={{
                            height: l * 7 + 4,
                            backgroundColor: l <= it.level ? "var(--primary)" : "rgba(0,38, 62,0.12)",
                          }}
                        />
                      ))}
                    </span>
                    <span className="text-xl font-bold">{it.name}</span>
                    <span
                      className={cn(
                        "ms-auto rounded-full px-2.5 py-1 text-xs",
                        i === 0 ? "bg-primary text-primary-foreground" : "border border-border",
                      )}
                    >
                      {it.tag}
                    </span>
                  </span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span
                        className="relative block overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <span className="block pt-3 leading-relaxed text-muted-foreground">{it.body}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
          <div id="modes-panel" role="tabpanel" className="lg:col-span-7">
            <Vault
              mode={m.id as VaultMode}
              level={m.level}
              labels={{
                ...vaultLabels,
                ai: m.links.amnay,
                providers: m.links.providers,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 03 · Prix ───────────────────────── */

/** Two tickets on a table, tilting toward the pointer; an "ou" coin between them. */
function Pricing() {
  const opts = [
    { ...pricing.optionA, accent: false },
    { ...pricing.optionB, accent: true, badge: undefined as string | undefined },
  ];
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const coin = useTransform(scrollYProgress, [0, 1], [-50, 50]);
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...pricing} />
        <div ref={ref} className="mt-14 grid items-center gap-6 [perspective:1400px] md:grid-cols-[1fr_auto_1fr] md:gap-4">
          {opts.map((o, i) => (
            <Ticket key={o.label} {...o} side={i === 0 ? "left" : "right"} />
          ))}
          <motion.span
            style={{ rotateY: coin }}
            className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-primary/40 bg-card text-sm font-bold text-foreground shadow-elevated order-2"
          >
            {pricing.or}
          </motion.span>
        </div>
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground">
          {pricing.note}
        </p>
      </div>
    </section>
  );
}

function Ticket({
  label,
  amount,
  unit,
  extra,
  badge,
  accent,
  side,
}: {
  label: string;
  amount: string;
  unit: string;
  extra: string;
  badge?: string | undefined;
  accent: boolean;
  side: "left" | "right";
}) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 18 });
  const sry = useSpring(ry, { stiffness: 160, damping: 18 });
  const glareX = useTransform(sry, [-10, 10], ["0%", "100%"]);
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 18);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 14);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };
  const base = side === "left" ? -4 : 4;
  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={reset}
      initial={reduce ? false : { opacity: 0, y: 40, rotate: base * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: base / 2 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 90, damping: 16 }}
      style={{ rotateX: srx, rotateY: sry }}
      className={cn(
        "relative mx-auto w-full max-w-[420px] [transform-style:preserve-3d]",
        side === "left" ? "order-1" : "order-3",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl px-8 pt-8 pb-7 shadow-elevated",
          accent ? "theme-dark border border-border bg-background" : "border border-border bg-card",
        )}
      >
        {/* glare */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          style={{ left: glareX }}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="section-label whitespace-nowrap text-muted-foreground">{label}</p>
          {badge && (
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs whitespace-nowrap text-primary">{badge}</span>
          )}
        </div>
        <p
          className="mt-6 text-[48px] leading-none font-bold tracking-tight text-foreground md:text-[56px]"
          style={{ transform: "translateZ(40px)" }}
        >
          {amount}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{unit}</p>
        {/* perforation */}
        <div aria-hidden className="relative -mx-8 my-6 h-px">
          <span className="absolute inset-x-8 top-0 border-t-2 border-dashed border-border" />
        </div>
        <p className="text-sm text-foreground">{extra}</p>
      </div>
    </motion.div>
  );
}

/* ───────────────────────── 04 · Pourquoi ce prix ───────────────────────── */

function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduce) {
      el.textContent = frNumber(to);
      return;
    }
    const c = animate(0, to, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = frNumber(Math.round(v / 1000) * 1000);
      },
    });
    return () => c.stop();
  }, [inView, reduce, to]);
  return (
    <span ref={ref} className={className}>
      {frNumber(reduce ? to : 0)}
    </span>
  );
}

/** Two bars that grow, numbers that count up, and the gap called out. */
function WhyPrice() {
  const reduce = useReducedMotion();
  const max = Math.max(whyPrice.benchmark, whyPrice.amnay);
  const saving = Math.round((1 - whyPrice.amnay / whyPrice.benchmark) * 100);
  const bars = [
    { label: whyPrice.benchmarkLabel, value: whyPrice.benchmark, approx: true, accent: false },
    { label: whyPrice.amnayLabel, value: whyPrice.amnay, approx: false, accent: true },
  ];
  return (
    <section className="theme-dark relative overflow-hidden bg-background py-24 lg:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 size-[520px] rounded-full bg-primary/15 blur-[120px]"
      />
      <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader {...whyPrice}>
            <p className="mt-6 max-w-md text-muted-foreground">{whyPrice.body}</p>
          </SectionHeader>
          <div className="mt-8 hidden max-w-[300px] mix-blend-lighten lg:block">
            <AgentPortrait agent="analyste" frame="bare" />
          </div>
        </div>
        <div className="lg:col-span-7 lg:pt-16">
          <div className="space-y-12">
            {bars.map((b, i) => (
              <div key={b.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-foreground">{b.label}</p>
                  <p className={cn("text-4xl font-bold tabular-nums", b.accent ? "text-primary" : "text-foreground")}>
                    {b.approx && `${whyPrice.approx} `}
                    <CountUp to={b.value} />{" "}
                    <span className="text-xs font-normal text-muted-foreground">{whyPrice.unit}</span>
                  </p>
                </div>
                <div className="relative mt-4 h-5 rounded-full bg-foreground/[0.07]">
                  <motion.div
                    className={cn(
                      "relative h-full origin-left rounded-full",
                      b.accent ? "bg-primary shadow-[0_0_30px_rgba(44,86, 151,0.6)]" : "bg-foreground/30",
                    )}
                    style={{ width: `${(b.value / max) * 100}%` }}
                    initial={reduce ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: i * 0.2 }}
                  />
                </div>
              </div>
            ))}
          </div>
          <motion.div
            className="mt-12 inline-flex items-center gap-4 rounded-2xl border border-primary/40 bg-primary/10 px-5 py-4"
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1.1, type: "spring", stiffness: 200, damping: 18 }}
          >
            <span className="text-3xl font-bold whitespace-nowrap text-primary">−{saving} %</span>
            <span className="max-w-[260px] text-sm text-foreground">{whyPrice.savingLabel}</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 05 · Contact ───────────────────────── */

function Contact() {
  const reduce = useReducedMotion();
  return (
    <section id={contactSection.id} className="relative scroll-mt-12 py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader {...contactSection}>
            <p className="mt-6 max-w-md text-muted-foreground">{contactSection.body}</p>
          </SectionHeader>
          <ul className="mt-8 space-y-3">
            {contactSection.points.map((p, i) => (
              <motion.li
                key={p}
                className="flex items-center gap-3 text-foreground"
                initial={reduce ? false : { opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10">
                  <Check className="size-3.5 text-primary" aria-hidden />
                </span>
                {p}
              </motion.li>
            ))}
          </ul>
          <motion.div
            className="mt-10 hidden max-w-[220px] lg:block"
            animate={reduce ? {} : { y: [0, -10, 0], rotate: [-2, 1, -2] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <AgentPortrait agent="vigie" frame="tile" />
          </motion.div>
        </div>
        <div className="lg:col-span-7">
          <ContactForm source="entreprise" />
        </div>
      </div>
    </section>
  );
}
