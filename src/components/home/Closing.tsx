import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ChevronsLeftRight, Plus } from "lucide-react";
import { DemoCta } from "@/components/fx/Cta";
import { heroImages, sceneImages } from "@/config/images";
import { plans } from "@/config/site";
import { beforeAfterV3, faqV3, finalV3, pricingV3 } from "@/content/accueil";
import { pickFaq } from "@/content/faq";
import { frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Orb, WhitePill } from "./HeroOrb";
import { Glow, Reveal, TextLink, display, ease, h2, label, muted } from "./shared";

/* ───────────────────────── before / after ───────────────────────── */

export function BeforeAfterDark() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { once: true, margin: "-120px" });
  const reduce = useReducedMotion();
  const pos = useMotionValue(reduce ? 50 : 90);
  const clip = useTransform(pos, (v) => `inset(0 ${100 - v}% 0 0)`);
  const left = useTransform(pos, (v) => `${v}%`);
  const [val, setVal] = useState(50);
  const dragging = useRef(false);

  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(pos, 50, { duration: 1.6, ease, delay: 0.3 });
    return () => c.stop();
  }, [inView, reduce, pos]);
  useEffect(() => pos.on("change", (v) => setVal(Math.round(v))), [pos]);

  const setFromX = (x: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) pos.set(Math.min(98, Math.max(2, ((x - r.left) / r.width) * 100)));
  };

  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:py-36">
        <Reveal className="max-w-4xl">
          <p className={label}>Avant, après</p>
          <h2 className={cn(h2, "mt-6")}>{beforeAfterV3.title}</h2>
        </Reveal>

        <Reveal delay={0.1} className="relative mt-14">
          <Glow className="top-1/2 left-1/2 size-[70rem] -translate-x-1/2 -translate-y-1/2" />
          <div
            ref={box}
            className="relative aspect-[16/9] cursor-ew-resize touch-pan-y overflow-hidden rounded-3xl border border-white/10 select-none"
            onPointerDown={(e) => {
              dragging.current = true;
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              setFromX(e.clientX);
            }}
            onPointerMove={(e) => dragging.current && setFromX(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            <img src={heroImages.desktop.src} alt={heroImages.desktop.alt} loading="lazy" draggable={false} className="absolute inset-0 size-full object-cover" />
            <motion.img
              src={sceneImages.probleme.src}
              alt={sceneImages.probleme.alt}
              loading="lazy"
              draggable={false}
              style={{ clipPath: clip }}
              className="absolute inset-0 size-full object-cover"
            />
            <span className="absolute top-5 left-5 rounded-full bg-black/50 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase backdrop-blur">
              {beforeAfterV3.before}
            </span>
            <span className="absolute top-5 right-5 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide text-[#030812] uppercase">
              {beforeAfterV3.after}
            </span>
            <motion.div style={{ left }} className="absolute inset-y-0 w-px -translate-x-1/2 bg-white shadow-[0_0_16px_2px_rgba(149,188,255,0.8)]">
              <span className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#030812] shadow-xl">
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
        </Reveal>

        <div className="mt-16 grid gap-10 sm:grid-cols-3">
          {beforeAfterV3.logs.map((l, i) => (
            <Reveal key={l.n} delay={i * 0.1} className="border-l border-white/15 pl-5">
              <p className={cn(display, "text-5xl tabular-nums lg:text-6xl")}>{l.n}</p>
              <p className={cn(muted, "mt-2 text-sm")}>{l.text}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-xs text-[#7891ac]">{beforeAfterV3.logLabel}</p>
      </div>
    </section>
  );
}

/* ───────────────────────── pricing ───────────────────────── */

export function PricingDark() {
  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:py-36">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal>
            <p className={label}>Tarifs</p>
            <h2 className={cn(h2, "mt-6")}>{pricingV3.title}</h2>
            <p className={cn(muted, "mt-5")}>{pricingV3.sub}</p>
          </Reveal>
          <TextLink href={pricingV3.link.href}>{pricingV3.link.label}</TextLink>
        </div>

        <div className="mt-16 grid border-t border-white/15 lg:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal
              key={p.id}
              delay={i * 0.1}
              className={cn(
                "relative flex flex-col py-10 lg:px-10",
                i > 0 && "border-t border-white/15 lg:border-t-0 lg:border-l",
                i === 0 && "lg:ps-0",
              )}
            >
              {p.highlighted && (
                <span aria-hidden className="absolute -top-px left-0 h-px w-full bg-gradient-to-r from-transparent via-[#95bcff] to-transparent shadow-[0_0_14px_2px_rgba(149,188,255,0.7)] lg:left-10 lg:w-[calc(100%-5rem)]" />
              )}
              <div className="flex items-center gap-3">
                <p className="text-lg text-white">{p.name}</p>
                {p.highlighted && (
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#030812]">{pricingV3.recommended}</span>
                )}
              </div>
              <p className={cn(muted, "mt-1 text-sm")}>{p.target}</p>
              <p className={cn(display, "mt-8 text-6xl tabular-nums")}>{frNumber(p.monthly)}</p>
              <p className={cn(muted, "mt-2 text-sm")}>{pricingV3.perMonth}</p>
              <p className="mt-6 text-sm text-white/85">
                {frNumber(p.credits)} {pricingV3.credits}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── faq ───────────────────────── */

export function FaqDark() {
  const items = pickFaq(faqV3.ids);
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <section className="relative">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-28 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:py-36">
        <Reveal>
          <p className={label}>Questions</p>
          <h2 className={cn(h2, "mt-6")}>{faqV3.title}</h2>
          <TextLink href={faqV3.link.href} className="mt-8">
            {faqV3.link.label}
          </TextLink>
        </Reveal>
        <ul className="border-t border-white/15">
          {items.map((q) => {
            const isOpen = open === q.id;
            return (
              <li key={q.id} className="border-b border-white/15">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : q.id)}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left text-xl text-white sm:text-2xl"
                >
                  {q.q}
                  <Plus className={cn("size-5 shrink-0 text-[#95bcff] transition-transform duration-300", isOpen && "rotate-45")} aria-hidden />
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.35, ease }}
                  className="overflow-hidden"
                >
                  <p className={cn(muted, "max-w-2xl pb-7 leading-relaxed")}>{q.a}</p>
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

export function FinalOrb() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-20 pb-32 text-center sm:px-6">
        <Reveal className="relative aspect-square w-72 sm:w-96">
          <Orb className="relative size-full" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className={cn(h2, "mt-4")}>{finalV3.title}</h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className={cn(muted, "mx-auto mt-6 max-w-xl text-[15px] leading-relaxed")}>{finalV3.body}</p>
        </Reveal>
        <Reveal delay={0.3} className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <WhitePill surface="home_final">{finalV3.primaryCta}</WhitePill>
          <DemoCta surface="home_final" className="rounded-full">
            {finalV3.secondaryCta}
          </DemoCta>
        </Reveal>
        <p className="mt-5 text-xs text-[#7891ac]">{finalV3.microcopy}</p>
      </div>
    </section>
  );
}
