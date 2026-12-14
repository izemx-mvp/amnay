import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, FileText } from "lucide-react";
import { AppLink } from "@/components/shared/AppLink";
import { sceneImages } from "@/config/images";
import { howV3, problemV3 } from "@/content/accueil";
import { tenderRows } from "@/content/product";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/** Fade-up once, used sparingly. */
export function Rise({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ───────────────────────── problem ───────────────────────── */

export function ProblemV3() {
  return (
    <section className="bg-background">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-32">
        <Rise className="order-2 lg:order-1">
          <img
            src={sceneImages.probleme.src}
            width={sceneImages.probleme.width}
            height={sceneImages.probleme.height}
            alt={sceneImages.probleme.alt}
            loading="lazy"
            className="w-full rounded-2xl shadow-[0_30px_60px_-30px_rgb(0_38_62/0.45)]"
          />
        </Rise>
        <div className="order-1 lg:order-2">
          <Rise>
            <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.02em] text-foreground sm:text-5xl">
              {problemV3.title}
            </h2>
          </Rise>
          <Rise delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{problemV3.body}</p>
          </Rise>
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {problemV3.pains.map((p, i) => (
              <Rise key={p} delay={0.15 + i * 0.06}>
                <li className="flex gap-4 py-4 text-foreground">
                  <span className="w-6 shrink-0 text-sm font-bold text-primary tabular-nums">{i + 1}</span>
                  {p}
                </li>
              </Rise>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── how it works ───────────────────────── */

const S = howV3.screens;

export function HowV3() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset["step"]));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="section-sable border-y border-border">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32">
        <Rise className="max-w-2xl">
          <h2 className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.02em] text-foreground sm:text-5xl">
            {howV3.title}
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">{howV3.sub}</p>
        </Rise>

        <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          {/* steps */}
          <div className="relative min-w-0">
            <div aria-hidden className="absolute top-2 bottom-2 left-[15px] hidden w-px bg-border lg:block" />
            {howV3.steps.map((s, i) => (
              <div
                key={s.n}
                data-step={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className="relative pb-14 lg:flex lg:min-h-[70vh] lg:items-center lg:pb-0"
              >
                <div className="lg:ps-14">
                  <span
                    className={cn(
                      "absolute top-1/2 left-0 hidden size-[31px] -translate-y-1/2 items-center justify-center rounded-full border text-xs font-bold transition-colors duration-500 lg:flex",
                      i <= active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    {i < active ? <Check className="size-4" aria-hidden /> : i + 1}
                  </span>
                  <h3
                    className={cn(
                      "font-display text-2xl font-bold transition-colors duration-500 sm:text-3xl",
                      i === active ? "text-foreground" : "text-foreground lg:text-muted-foreground",
                    )}
                  >
                    <span className="me-2 text-primary lg:hidden">{i + 1}.</span>
                    {s.name}
                  </h3>
                  <p className="mt-3 max-w-md text-muted-foreground">{s.body}</p>
                  {/* mobile: the screen right under its step */}
                  <div className="mt-6 lg:hidden">
                    <Screen step={i} />
                  </div>
                </div>
              </div>
            ))}
            <AppLink
              href={howV3.link.href}
              className="mt-6 inline-flex items-center gap-2 font-bold text-primary hover:underline lg:ms-14"
            >
              {howV3.link.label}
              <ArrowRight className="size-4" aria-hidden />
            </AppLink>
          </div>

          {/* sticky screen (desktop) */}
          <div className="hidden min-w-0 lg:block">
            <div className="sticky top-[18vh]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.4, ease }}
                >
                  <Screen step={active} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── app screens ───────────────────────── */

function Window({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="theme-light overflow-hidden rounded-xl border border-[#ccd9e8] bg-white text-[#00263e] shadow-[0_40px_80px_-40px_rgb(0_38_62/0.45)]">
      <div className="flex items-center gap-2 border-b border-[#ccd9e8] px-4 py-2.5">
        <img src="/brand/amnay-pictogram-light.png" alt="" className="size-4" />
        <span className="text-sm font-bold">{title.replace("app.amnay — ", "")}</span>
        <span className="ms-auto rounded border border-[#ccd9e8] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#43566c] uppercase">
          Données d'exemple
        </span>
      </div>
      <div className="min-h-[22rem] bg-[#f3f6fa] p-4 sm:p-5">{children}</div>
    </div>
  );
}

export function Screen({ step }: { step: number }) {
  if (step === 0) return <DetectScreen />;
  if (step === 1) return <ReadScreen />;
  if (step === 2) return <DecideScreen />;
  return <RespondScreen />;
}

function DetectScreen() {
  return (
    <Window title={S.detect.title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#43566c]">
        <span className="font-bold text-[#00263e]">{S.detect.profile}</span>
        <span>{S.detect.counter}</span>
      </div>
      <ul className="space-y-2">
        {tenderRows.map((r, i) => (
          <motion.li
            key={r.ref}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.35 }}
            className="flex items-center gap-3 rounded-lg border border-[#ccd9e8] bg-white px-3 py-2.5"
          >
            <ScoreBar value={r.score} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{r.title}</p>
              <p className="text-[11px] text-[#43566c]">
                {r.ref} · {r.buyer}
              </p>
            </div>
            <span className="text-xs text-[#43566c]">J-{r.deadlineDays}</span>
          </motion.li>
        ))}
      </ul>
    </Window>
  );
}

function ScoreBar({ value }: { value: number }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums",
        value >= 80 ? "bg-[#e3f2ea] text-[#26634a]" : value >= 70 ? "bg-[#e5edf7] text-[#2c5697]" : "bg-[#eef1f5] text-[#43566c]",
      )}
    >
      {value}
    </span>
  );
}

function ReadScreen() {
  return (
    <Window title={S.read.title}>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
        {/* the page */}
        <div className="relative rounded-lg border border-[#ccd9e8] bg-white p-4">
          <div className="mb-3 flex items-center gap-2 text-xs text-[#43566c]">
            <FileText className="size-3.5" aria-hidden />
            {S.read.file} · {S.read.page}
          </div>
          <div className="space-y-2">
            {[90, 76, 84, 60, 88, 70, 80, 54].map((w, i) => (
              <span
                key={i}
                className={cn("block h-2 rounded-full", i === 3 ? "bg-[#c5d7f2]" : "bg-[#e5edf7]")}
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
          <motion.div
            aria-hidden
            initial={{ top: "18%" }}
            animate={{ top: ["18%", "86%", "18%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-x-3 h-6 rounded bg-[#95bcff]/25"
          />
        </div>
        {/* extracted facts */}
        <ul className="space-y-2">
          {S.read.facts.map((f, i) => (
            <motion.li
              key={f.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.25 }}
              className="rounded-lg border border-[#ccd9e8] bg-white px-3 py-2.5"
            >
              <p className="text-xs text-[#43566c]">{f.label}</p>
              <p className="font-bold">{f.value}</p>
              <p className="mt-0.5 text-[11px] text-[#2c5697]">{f.cite}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </Window>
  );
}

function DecideScreen() {
  const reduce = useReducedMotion();
  return (
    <Window title={S.decide.title}>
      <div className="flex items-center gap-4 rounded-lg bg-[#00263e] p-4 text-white">
        <div className="flex size-14 flex-col items-center justify-center rounded-lg bg-[#82d8ae] text-[#091a2b]">
          <span className="text-lg leading-none font-black">{S.decide.verdict}</span>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums">{S.decide.score}/100</p>
          <p className="text-sm text-[#cfddf0]">{S.decide.verdictNote}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {S.decide.criteria.map((c, i) => (
          <li key={c.label}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{c.label}</span>
              <span className="font-bold tabular-nums">{c.value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#e5edf7]">
              <motion.div
                initial={{ width: reduce ? `${c.value}%` : 0 }}
                animate={{ width: `${c.value}%` }}
                transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease }}
                className="h-full rounded-full bg-[#2c5697]"
              />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        {S.decide.pieces.map((p) => (
          <span key={p} className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs ring-1 ring-[#ccd9e8]">
            <Check className="size-3 text-[#26634a]" aria-hidden />
            {p}
          </span>
        ))}
      </div>
    </Window>
  );
}

function RespondScreen() {
  const reduce = useReducedMotion();
  const full = S.respond.text;
  const [n, setN] = useState(reduce ? full.length : 0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setN((v) => (v >= full.length ? v : v + 3)), 30);
    return () => clearInterval(id);
  }, [full, reduce]);
  return (
    <Window title={S.respond.title}>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <ol className="space-y-1 text-sm">
          {S.respond.outline.map((o, i) => (
            <li
              key={o}
              className={cn(
                "rounded-md px-2 py-1.5",
                i === S.respond.activeOutline ? "bg-[#c5d7f2] font-bold" : "text-[#43566c]",
              )}
            >
              {o}
            </li>
          ))}
        </ol>
        <div className="rounded-lg border border-[#ccd9e8] bg-white p-4">
          <p className="font-bold">{S.respond.heading}</p>
          <p className="mt-2 min-h-[7.5rem] text-sm leading-relaxed text-[#43566c]">
            {full.slice(0, n)}
            {n < full.length && <span className="ms-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-[#2c5697]" />}
          </p>
          <p className="mt-3 text-[11px] text-[#2c5697]">{S.respond.style}</p>
        </div>
      </div>
    </Window>
  );
}
