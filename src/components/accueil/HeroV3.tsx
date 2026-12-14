import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Check, FileText } from "lucide-react";
import { DemoCta, TrialCta } from "@/components/fx/Cta";
import { heroV3 } from "@/content/accueil";
import { cn } from "@/lib/utils";

/**
 * Home hero v3: plain headline on the left, the real Amnay screen on the right
 * playing one tender from arrival to verdict. A timeline, not decoration:
 * rows arrive → first row opens → the dossier is read page by page →
 * facts come out with their citation → verdict. Loops while visible.
 */
export function HeroV3() {
  return (
    <section className="theme-dark relative overflow-hidden bg-[#091a2b]">
      {/* one soft light source, top right */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] h-[42rem] w-[42rem] rounded-full bg-[#2c5697]/35 blur-[140px]"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pt-32 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10 lg:pt-36 lg:pb-28">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[42px] leading-[1.04] font-bold tracking-[-0.03em] text-white sm:text-6xl lg:text-[68px]"
          >
            {heroV3.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-[34rem] text-lg leading-relaxed text-[#cfddf0]"
          >
            {heroV3.subtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <TrialCta surface="home_hero">{heroV3.primaryCta}</TrialCta>
            <DemoCta surface="home_hero">{heroV3.secondaryCta}</DemoCta>
          </motion.div>
          <p className="mt-4 text-sm text-[#7891ac]">{heroV3.microcopy}</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <BriefDemo />
          <img
            src="/images/bot/cube-3d.webp"
            alt=""
            aria-hidden
            className="pointer-events-none absolute -bottom-14 -left-6 w-28 drop-shadow-[0_24px_30px_rgb(0_0_0/0.5)] motion-safe:animate-[float_6s_ease-in-out_infinite] sm:-bottom-16 sm:-left-14 sm:w-36"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── the demo ───────────────────────── */

const d = heroV3.demo;
// timeline (ms from loop start)
const T = { rows: 400, open: 2600, read: 3200, facts: [6200, 6900, 7600], verdict: 8500, end: 12500 };

function useTimeline(active: boolean, reduce: boolean) {
  const [t, setT] = useState(reduce ? T.end : 0);
  useEffect(() => {
    if (reduce || !active) return;
    let start = performance.now() - t;
    let raf = 0;
    let last = -1;
    const tick = (now: number) => {
      let e = now - start;
      if (e > T.end) {
        start = now;
        e = 0;
      }
      // re-render ~12 times a second, enough for counters
      const q = Math.floor(e / 80);
      if (q !== last) {
        last = q;
        setT(e);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduce]);
  return t;
}

function BriefDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const reduce = !!useReducedMotion();
  const t = useTimeline(inView, reduce);

  const rowsShown = Math.min(d.rows.length, Math.max(0, Math.floor((t - T.rows) / 450) + 1));
  const open = t >= T.open;
  const readP = Math.min(1, Math.max(0, (t - T.read) / (T.facts[0]! - T.read)));
  const page = Math.max(1, Math.round(readP * d.readerPages));
  const factsShown = T.facts.filter((f) => t >= f).length;
  const verdict = t >= T.verdict;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Démonstration : Amnay repère un appel d'offres, lit le dossier de 212 pages et le déclare éligible avec un score de 92."
      className="overflow-hidden rounded-xl border border-white/10 bg-[#f3f6fa] text-[#00263e] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.75)]"
    >
      {/* title bar */}
      <div className="flex items-center justify-between border-b border-[#ccd9e8] bg-white px-4 py-2.5">
        <div className="flex items-center gap-2">
          <img src="/brand/amnay-pictogram-light.png" alt="" className="size-5" />
          <span className="text-sm font-bold">{d.tab}</span>
        </div>
        <span className="rounded border border-[#ccd9e8] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#43566c] uppercase">
          {d.sample}
        </span>
      </div>

      <div className="grid min-h-[22rem] sm:grid-cols-[1fr_1.05fr]">
        {/* list */}
        <ul className="flex flex-col gap-2 p-3 sm:border-e sm:border-[#ccd9e8]">
          {d.rows.map((r, i) => (
            <AnimatePresence key={r.ref} initial={false}>
              {i < rowsShown && (
                <motion.li
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "rounded-lg border bg-white p-3 transition-colors duration-300",
                    i === 0 && open ? "border-[#2c5697] shadow-[0_0_0_3px_rgb(44_86_151/0.12)]" : "border-[#ccd9e8]",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[13px] leading-snug font-bold">{r.title}</p>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums",
                        r.score >= 80 ? "bg-[#e3f2ea] text-[#26634a]" : "bg-[#e5edf7] text-[#43566c]",
                      )}
                    >
                      {r.score}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#43566c]">
                    {r.buyer} — J-{r.deadlineDays}
                  </p>
                </motion.li>
              )}
            </AnimatePresence>
          ))}
        </ul>

        {/* detail */}
        <div className="relative hidden p-4 sm:block">
          <AnimatePresence mode="wait">
            {!open ? (
              <motion.p
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-24 text-center text-sm text-[#75849a]"
              >
                Nouveaux avis comparés à votre profil…
              </motion.p>
            ) : (
              <motion.div key="open" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                <p className="text-[11px] font-bold tracking-wide text-[#43566c] uppercase">{d.readingLabel}</p>
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#ccd9e8] bg-white px-3 py-2">
                  <FileText className="size-4 text-[#2c5697]" aria-hidden />
                  <span className="text-sm font-bold">{d.readerFile}</span>
                  <span className="ms-auto text-xs text-[#43566c] tabular-nums">
                    p. {page} / {d.readerPages}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e5edf7]">
                  <div className="h-full rounded-full bg-[#2c5697]" style={{ width: `${readP * 100}%` }} />
                </div>

                <ul className="mt-4 space-y-2">
                  {d.facts.map((f, i) => (
                    <AnimatePresence key={f.label}>
                      {i < factsShown && (
                        <motion.li
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="rounded-lg bg-white px-3 py-2 ring-1 ring-[#ccd9e8]"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs text-[#43566c]">{f.label}</span>
                            <span className="text-sm font-bold">{f.value}</span>
                          </div>
                          <p className="mt-0.5 text-[10px] text-[#2c5697]">{f.cite}</p>
                        </motion.li>
                      )}
                    </AnimatePresence>
                  ))}
                </ul>

                <AnimatePresence>
                  {verdict && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: "spring", stiffness: 380, damping: 26 }}
                      className="mt-4 flex items-center gap-3 rounded-lg bg-[#00263e] px-3 py-2.5 text-white"
                    >
                      <span className="flex size-9 items-center justify-center rounded-md bg-[#82d8ae] text-[#091a2b]">
                        <Check className="size-5" aria-hidden />
                      </span>
                      <div>
                        <p className="text-sm font-bold">
                          {d.verdict} · {d.score}/100
                        </p>
                        <p className="text-[11px] text-[#cfddf0]">{d.verdictNote}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
