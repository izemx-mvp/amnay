import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronsLeftRight, FileText, Plus } from "lucide-react";
import { DemoCta, TrialCta } from "@/components/fx/Cta";
import { AppLink } from "@/components/shared/AppLink";
import { agentImage, heroImages, sceneImages } from "@/config/images";
import { plans } from "@/config/site";
import { agentsV3, beforeAfterV3, faqV3, finalV3, pricingV3 } from "@/content/accueil";
import { pickFaq } from "@/content/faq";
import { frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Rise } from "./StoryV3";

const h2 = "font-display text-4xl leading-[1.08] font-bold tracking-[-0.02em] sm:text-5xl";

function MoreLink({ href, label, dark }: { href: string; label: string; dark?: boolean }) {
  return (
    <AppLink
      href={href}
      className={cn("inline-flex items-center gap-2 font-bold hover:underline", dark ? "text-[#95bcff]" : "text-primary")}
    >
      {label}
      <ArrowRight className="size-4" aria-hidden />
    </AppLink>
  );
}

/* ───────────────────────── agents ───────────────────────── */

export function AgentsV3() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 40%"] });
  const docX = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const lineW = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const [hover, setHover] = useState<number | null>(null);
  const pipeN = agentsV3.pipeline.length;

  return (
    <section className="theme-dark bg-[#091a2b]">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Rise className="max-w-2xl">
            <h2 className={cn(h2, "text-white")}>{agentsV3.title}</h2>
            <p className="mt-5 text-lg text-[#cfddf0]">{agentsV3.sub}</p>
          </Rise>
          <MoreLink href={agentsV3.link.href} label={agentsV3.link.label} dark />
        </div>

        <div ref={ref} className="mt-16">
          {/* the dossier travelling through the pipeline (5 first agents) */}
          <div className="relative mb-6 hidden lg:block" style={{ width: `${(pipeN / agentsV3.list.length) * 100}%` }}>
            <div className="mx-[7%] h-px bg-white/15" />
            <motion.div className="absolute top-0 left-[7%] h-px bg-[#95bcff]" style={{ width: reduce ? "86%" : lineW, maxWidth: "86%" }} />
            <motion.div
              aria-hidden
              className="absolute -top-3.5 left-[7%] w-[86%]"
            >
              <motion.span
                style={{ left: reduce ? "100%" : docX }}
                className="absolute flex size-7 -translate-x-1/2 items-center justify-center rounded-md bg-white text-[#2c5697] shadow-lg"
              >
                <FileText className="size-4" />
              </motion.span>
            </motion.div>
          </div>

          <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0 lg:pb-0">
            {agentsV3.list.map((a, i) => {
              const img = agentImage(a.name);
              const parallel = i >= pipeN;
              return (
                <li
                  key={a.name}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  className="w-44 shrink-0 snap-start lg:w-auto"
                >
                  <Rise delay={i * 0.05}>
                    <div
                      className={cn(
                        "overflow-hidden rounded-xl border transition-colors duration-300",
                        hover === i ? "border-[#95bcff]/50" : "border-white/10",
                      )}
                    >
                      {img && (
                        <img
                          src={img.src}
                          alt={img.alt}
                          width={img.width}
                          height={img.height}
                          loading="lazy"
                          className={cn(
                            "aspect-square w-full object-cover transition-transform duration-500",
                            hover === i && "scale-[1.04]",
                          )}
                        />
                      )}
                    </div>
                    <p className="mt-3 flex items-center gap-2 font-bold text-white">
                      <span className="text-xs text-[#7891ac] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      {a.name}
                    </p>
                    <p className="text-sm text-[#cfddf0]">{a.role}</p>
                    {parallel && <p className="mt-1 text-xs text-[#7891ac]">En continu</p>}
                    <p
                      className={cn(
                        "mt-2 text-xs text-[#95bcff] transition-opacity duration-300 lg:opacity-0",
                        hover === i && "lg:opacity-100",
                      )}
                    >
                      {a.log}
                    </p>
                  </Rise>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── before / after ───────────────────────── */

export function BeforeAfterV3() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { once: true, margin: "-120px" });
  const reduce = useReducedMotion();
  const pos = useMotionValue(reduce ? 50 : 88);
  const clip = useTransform(pos, (v) => `inset(0 ${100 - v}% 0 0)`);
  const left = useTransform(pos, (v) => `${v}%`);
  const [val, setVal] = useState(50);
  const dragging = useRef(false);

  // one gentle reveal when it enters the screen
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(pos, 50, { duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 });
    return () => c.stop();
  }, [inView, reduce, pos]);
  useEffect(() => pos.on("change", (v) => setVal(Math.round(v))), [pos]);

  const setFromX = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    pos.set(Math.min(98, Math.max(2, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <Rise className="max-w-3xl">
          <h2 className={cn(h2, "text-foreground")}>{beforeAfterV3.title}</h2>
        </Rise>

        <Rise delay={0.1} className="mt-12">
          <div
            ref={box}
            className="relative aspect-[16/9] cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl select-none shadow-[0_40px_80px_-40px_rgb(0_38_62/0.5)]"
            onPointerDown={(e) => {
              dragging.current = true;
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              setFromX(e.clientX);
            }}
            onPointerMove={(e) => dragging.current && setFromX(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {/* after (full) */}
            <img
              src={heroImages.desktop.src}
              alt={heroImages.desktop.alt}
              loading="lazy"
              draggable={false}
              className="absolute inset-0 size-full object-cover"
            />
            {/* before (clipped) */}
            <motion.img
              src={sceneImages.probleme.src}
              alt={sceneImages.probleme.alt}
              loading="lazy"
              draggable={false}
              style={{ clipPath: clip }}
              className="absolute inset-0 size-full object-cover"
            />
            <span className="absolute top-4 left-4 rounded-md bg-black/55 px-2.5 py-1 text-sm font-bold text-white backdrop-blur">
              {beforeAfterV3.before}
            </span>
            <span className="absolute top-4 right-4 rounded-md bg-[#2c5697]/85 px-2.5 py-1 text-sm font-bold text-white backdrop-blur">
              {beforeAfterV3.after}
            </span>
            {/* handle */}
            <motion.div style={{ left }} className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.1)]">
              <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#00263e] shadow-xl">
                <ChevronsLeftRight className="size-5" aria-hidden />
              </span>
            </motion.div>
            <input
              type="range"
              min={2}
              max={98}
              value={val}
              onChange={(e) => pos.set(Number(e.target.value))}
              aria-label={beforeAfterV3.hint}
              className="sr-only"
            />
          </div>
          <p className="mt-3 text-center text-sm text-muted-foreground">{beforeAfterV3.hint}</p>
        </Rise>

        <div className="mt-12 grid gap-8 border-t border-border pt-10 sm:grid-cols-3">
          {beforeAfterV3.logs.map((l, i) => (
            <Rise key={l.n} delay={i * 0.08}>
              <p className="font-display text-4xl font-bold text-foreground tabular-nums">{l.n}</p>
              <p className="mt-1 text-muted-foreground">{l.text}</p>
            </Rise>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">{beforeAfterV3.logLabel}</p>
      </div>
    </section>
  );
}

/* ───────────────────────── pricing ───────────────────────── */

export function PricingV3() {
  return (
    <section className="section-sable border-y border-border">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Rise>
            <h2 className={cn(h2, "text-foreground")}>{pricingV3.title}</h2>
            <p className="mt-4 text-lg text-muted-foreground">{pricingV3.sub}</p>
          </Rise>
          <MoreLink href={pricingV3.link.href} label={pricingV3.link.label} />
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {plans.map((p, i) => (
            <Rise key={p.id} delay={i * 0.08}>
              <div
                className={cn(
                  "flex h-full flex-col rounded-xl border bg-card p-7",
                  p.highlighted ? "border-primary shadow-[0_0_0_1px_var(--color-primary)]" : "border-border",
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-foreground">{p.name}</p>
                  {p.highlighted && (
                    <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                      {pricingV3.recommended}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{p.target}</p>
                <p className="mt-6 font-display text-4xl font-bold text-foreground tabular-nums">
                  {frNumber(p.monthly)}
                  <span className="ms-2 text-sm font-normal text-muted-foreground">{pricingV3.perMonth}</span>
                </p>
                <p className="mt-2 text-sm text-foreground">
                  {frNumber(p.credits)} {pricingV3.credits}
                </p>
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── faq ───────────────────────── */

export function FaqV3() {
  const items = pickFaq(faqV3.ids);
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <section className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:py-32">
        <Rise>
          <h2 className={cn(h2, "text-foreground")}>{faqV3.title}</h2>
          <div className="mt-6">
            <MoreLink href={faqV3.link.href} label={faqV3.link.label} />
          </div>
        </Rise>
        <ul className="divide-y divide-border border-y border-border">
          {items.map((q) => {
            const isOpen = open === q.id;
            return (
              <li key={q.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : q.id)}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-bold text-foreground"
                >
                  {q.q}
                  <Plus
                    className={cn("size-5 shrink-0 text-primary transition-transform duration-300", isOpen && "rotate-45")}
                    aria-hidden
                  />
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-6 leading-relaxed text-muted-foreground">{q.a}</p>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── final call ───────────────────────── */

export function FinalV3() {
  return (
    <section className="theme-dark relative overflow-hidden bg-[#091a2b]">
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-30%] left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[#2c5697]/30 blur-[140px]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:py-32">
        <Rise>
          <h2 className={cn(h2, "text-white")}>{finalV3.title}</h2>
          <p className="mt-5 max-w-xl text-lg text-[#cfddf0]">{finalV3.body}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <TrialCta surface="home_final">{finalV3.primaryCta}</TrialCta>
            <DemoCta surface="home_final">{finalV3.secondaryCta}</DemoCta>
          </div>
          <p className="mt-4 text-sm text-[#7891ac]">{finalV3.microcopy}</p>
        </Rise>
        <Rise delay={0.15} className="flex justify-center">
          <img
            src="/images/bot/cube-3d.webp"
            alt=""
            aria-hidden
            loading="lazy"
            className="w-56 drop-shadow-[0_30px_40px_rgb(0_0_0/0.5)] motion-safe:animate-[float_6s_ease-in-out_infinite] lg:w-72"
          />
        </Rise>
      </div>
    </section>
  );
}
