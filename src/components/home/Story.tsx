import { useEffect, useRef, useState } from "react";
import {
  type MotionValue,
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Screen } from "@/components/accueil/StoryV3";
import { howV3 } from "@/content/accueil";
import { cn } from "@/lib/utils";
import { Glow, Reveal, TextLink, display, ease, h2, label, muted } from "./shared";

/* ───────────────────────── manifesto: words light up as you scroll ───────────────────────── */

const DARK = "Un dossier de 212 pages. Trois jours pour répondre. Personne pour le lire.";
const LIGHT = "Amnay le lit pour vous, chaque matin, avant votre café.";

function Word({ word, i, n, p, blue }: { word: string; i: number; n: number; p: MotionValue<number>; blue: boolean }) {
  const start = (i / n) * 0.8;
  const opacity = useTransform(p, [start, start + 0.08], [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={cn("inline-block", blue && "text-[#95bcff]")}>
      {word}&nbsp;
    </motion.span>
  );
}

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const words = [...DARK.split(" ").map((w) => ({ w, blue: false })), ...LIGHT.split(" ").map((w) => ({ w, blue: true }))];

  return (
    <section ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-screen items-center">
        <Glow className="top-1/2 left-1/2 size-[50rem] -translate-x-1/2 -translate-y-1/2" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className={label}>Le problème</p>
          <p className={cn(display, "mt-6 text-[34px] leading-[1.12] sm:text-5xl lg:text-[64px]")}>
            {reduce
              ? words.map((x, i) => (
                  <span key={i} className={x.blue ? "text-[#95bcff]" : undefined}>
                    {x.w}{" "}
                  </span>
                ))
              : words.map((x, i) => (
                  <Word key={i} word={x.w} i={i} n={words.length} p={scrollYProgress} blue={x.blue} />
                ))}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── steps: one stream of light, four stops ───────────────────────── */

export function StepsStream() {
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start 60%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const lineH = useTransform(line, [0, 1], ["0%", "100%"]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset["step"]));
        }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:py-36">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal className="max-w-3xl">
            <p className={label}>Comment ça marche</p>
            <h2 className={cn(h2, "mt-6")}>{howV3.title}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className={cn(muted, "max-w-sm")}>{howV3.sub}</p>
          </Reveal>
        </div>

        <div ref={wrap} className="mt-20 grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <div className="relative min-w-0">
            {/* the stream */}
            <div aria-hidden className="absolute top-0 bottom-0 left-[5px] hidden w-px bg-white/10 lg:block" />
            <motion.div
              aria-hidden
              style={{ height: lineH }}
              className="absolute top-0 left-[5px] hidden w-px bg-gradient-to-b from-[#95bcff]/0 via-[#95bcff] to-white shadow-[0_0_12px_2px_rgba(149,188,255,0.6)] lg:block"
            />
            {howV3.steps.map((s, i) => (
              <div
                key={s.n}
                data-step={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className="relative pb-16 lg:flex lg:min-h-[75vh] lg:items-center lg:pb-0"
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1/2 left-0 hidden size-[11px] -translate-y-1/2 rounded-full transition-all duration-500 lg:block",
                    i <= active ? "bg-white shadow-[0_0_14px_4px_rgba(149,188,255,0.8)]" : "bg-white/20",
                  )}
                />
                <div className="lg:ps-12">
                  <p className="font-display text-sm text-[#95bcff] tabular-nums">{s.n}</p>
                  <h3
                    className={cn(
                      display,
                      "mt-2 text-3xl transition-opacity duration-500 sm:text-5xl",
                      i === active ? "opacity-100" : "opacity-100 lg:opacity-35",
                    )}
                  >
                    {s.name}
                  </h3>
                  <p className={cn(muted, "mt-4 max-w-md text-[15px] leading-relaxed")}>{s.body}</p>
                  <div className="mt-8 lg:hidden">
                    <Framed>
                      <Screen step={i} />
                    </Framed>
                  </div>
                </div>
              </div>
            ))}
            <TextLink href={howV3.link.href} className="lg:ms-12">
              {howV3.link.label}
            </TextLink>
          </div>

          <div className="hidden min-w-0 lg:block">
            <div className="sticky top-[16vh]">
              <Framed>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                    transition={{ duration: 0.45, ease }}
                  >
                    <Screen step={active} />
                  </motion.div>
                </AnimatePresence>
              </Framed>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The app screens sit on a pane of dark glass with a blue under-glow. */
function Framed({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-2 shadow-[0_0_80px_-20px_rgba(44,86,151,0.7)] backdrop-blur sm:p-3">
      {children}
    </div>
  );
}
