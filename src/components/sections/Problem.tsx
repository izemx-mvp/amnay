import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { FloatingPaper } from "@/components/fx/Paper";
import { Ticker } from "@/components/fx/Ticker";
import { ChevronDeco } from "@/components/brand/ChevronDeco";
import { SceneImage } from "@/components/shared/Mascot";
import { mascotsOnLight, sceneImages } from "@/config/images";
import { problem } from "@/content/home";

const ease = [0.22, 1, 0.36, 1] as const;

/** Home: big statement beside the "before" scene, the four pains, and the "receipt" of today's cost. */
export function Problem() {
  const reduce = useReducedMotion();
  const r = problem.receipt;
  // the "before" scene tips up into place as it scrolls in (3D, CSS only)
  const sceneRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ["start end", "center center"] });
  const tilt = useTransform(scrollYProgress, [0, 1], [26, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], [0.9, 1]);

  return (
    <section className="section-sable relative overflow-hidden py-24 lg:py-32">
      <ChevronDeco shape="down" className="absolute -end-28 -top-20 hidden w-[420px] lg:block" />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <p className="section-label flex items-center gap-3">
          <span className="h-0.5 w-8 bg-current" aria-hidden />
          {problem.index} — {problem.label}
        </p>

        {/* "Before": the user buried in files (7/12) beside the big statement (5/12). */}
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className={mascotsOnLight ? "lg:order-2 lg:col-span-5" : "lg:col-span-8"}>
            <h2 className="h2-display">
              {problem.statement.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className={i === 2 ? "block text-muted-foreground" : "block text-foreground"}
                    initial={reduce ? false : { y: "100%", opacity: 0 }}
                    whileInView={{ y: "0%", opacity: 1 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.8, ease, delay: i * 0.18 }}
                  >
                    {line.before && <>{line.before} </>}
                    {line.n !== null && (
                      <Ticker value={line.n} duration={1.6} className="text-primary" />
                    )}
                    {line.after && <> {line.after}</>}
                  </motion.span>
                </span>
              ))}
            </h2>
            <p className="mt-6 max-w-xl text-muted-foreground">{problem.lead}</p>
          </div>
          {/* "before": the user alone, buried in files, late at night */}
          {mascotsOnLight && (
            <div ref={sceneRef} className="relative lg:order-1 lg:col-span-7 [perspective:1400px]">
              {/* loose tender pages drifting around the scene, at three depths */}
              <FloatingPaper className="top-[38%] -left-5 z-20 w-14 sm:w-[72px]" depth={1.6} rotate={{ x: 18, y: 24, z: -14 }} delay={0} />
              <FloatingPaper className="-right-3 top-[18%] z-20 w-14 sm:w-[72px]" depth={2.2} rotate={{ x: -10, y: -30, z: 12 }} blur={1} delay={1.4} />
              <FloatingPaper className="-bottom-8 left-[22%] z-20 w-12 sm:w-16" depth={0.8} rotate={{ x: 30, y: -12, z: 6 }} blur={0.6} delay={0.8} />
              <FloatingPaper className="-bottom-12 -right-6 z-0 hidden w-24 sm:block" depth={0.5} rotate={{ x: 8, y: 20, z: -20 }} blur={2} delay={2.1} />
              <motion.div
                className="relative z-10 origin-bottom"
                style={reduce ? {} : { rotateX: tilt, scale: lift }}
              >
                <SceneImage
                  image={sceneImages.probleme}
                  vignette={false}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="rounded-xl border border-border shadow-elevated"
                />
              </motion.div>
            </div>
          )}
        </div>

        {/* 4 pains (2×2, hairlines) beside the cost receipt */}
        <div className="mt-16 grid items-center gap-14 lg:grid-cols-12">
          <ol className="grid border-t border-border sm:grid-cols-2 lg:col-span-7">
            {problem.pains.map((c, i) => (
              <motion.li
                key={c.title}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease, delay: i * 0.08 }}
                className="border-b border-border py-8 sm:pe-8 sm:even:border-s sm:even:ps-8 sm:even:pe-0"
              >
                <span className="text-outline block text-[64px] leading-none font-bold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="h3-card mt-5 text-foreground">{c.title}</h3>
                <p className="mt-2 text-muted-foreground">{c.body}</p>
              </motion.li>
            ))}
          </ol>

          <motion.div
            className="lg:col-span-5"
            initial={reduce ? false : { opacity: 0, y: -40, rotate: -5 }}
            whileInView={{ opacity: 1, y: 0, rotate: -2 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease }}
          >
            <div
              className="mx-auto max-w-sm bg-card px-7 pt-8 pb-12 text-[13px] text-foreground"
              style={{
                maskImage:
                  "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 18px 100%",
                WebkitMask:
                  "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 18px 100%",
              }}
            >
              <p className="text-center text-xs tracking-[0.2em]">{r.header}</p>
              <p className="mt-1 text-center text-xs opacity-60">{r.subheader}</p>
              <div className="my-5 border-t border-dashed border-current/40" />
              <ul className="space-y-4">
                {r.lines.map((l) => (
                  <li key={l.label}>
                    <div className="flex items-baseline gap-2">
                      <span>{l.label}</span>
                      <span className="flex-1 border-b border-dotted border-current/40" />
                      <span className="font-bold whitespace-nowrap">{l.amount}</span>
                    </div>
                    <p className="text-end text-xs opacity-60">{l.unit}</p>
                  </li>
                ))}
              </ul>
              <div className="my-5 border-t border-dashed border-current/40" />
              <p className="text-xs tracking-wider">{r.totalLabel}</p>
              <p className="mt-1 text-2xl font-bold">{r.total}</p>
              <div className="my-5 border-t border-dashed border-current/40" />
              <div className="flex items-baseline justify-between gap-2 text-primary">
                <span>{r.footer}</span>
                <span className="font-bold">{r.footerAmount}</span>
              </div>
              <div
                aria-hidden
                className="mt-6 h-10 bg-[repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_4px,currentColor_4px_5px,transparent_5px_9px)] opacity-70"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
