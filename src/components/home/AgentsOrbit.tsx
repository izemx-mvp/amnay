import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { agentImage } from "@/config/images";
import { agentsV3 } from "@/content/accueil";
import { cn } from "@/lib/utils";
import { Orb } from "./HeroOrb";
import { Reveal, TextLink, display, ease, h2, label, muted } from "./shared";

/**
 * The seven agents orbit the Amnay core. The ring turns with the scroll;
 * the agent at the top (or the one you point at) is described on the left.
 * Auto-advances every few seconds while nobody interacts.
 */
export function AgentsOrbit() {
  const list = agentsV3.list;
  const n = list.length;
  const section = useRef<HTMLDivElement>(null);
  const inView = useInView(section, { margin: "-20%" });
  const reduce = useReducedMotion();
  const [sel, setSel] = useState(0);
  const [held, setHeld] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
  const spin = useTransform(scrollYProgress, [0, 1], [-25, 25]);
  const counter = useTransform(spin, (v) => -v);

  useEffect(() => {
    if (!inView || held || reduce) return;
    const id = setInterval(() => setSel((s) => (s + 1) % n), 3200);
    return () => clearInterval(id);
  }, [inView, held, reduce, n]);

  const a = list[sel]!;

  return (
    <section ref={section} className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 py-28 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:py-36">
        <div>
          <Reveal>
            <p className={label}>Les agents</p>
            <h2 className={cn(h2, "mt-6")}>{agentsV3.title}</h2>
            <p className={cn(muted, "mt-6 max-w-md text-[15px] leading-relaxed")}>{agentsV3.sub}</p>
          </Reveal>

          <div className="mt-12 min-h-[13rem] border-t border-white/15 pt-6" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={a.name}
                initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
                transition={{ duration: 0.4, ease }}
              >
                <p className="font-display text-sm text-[#95bcff] tabular-nums">
                  {String(sel + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                  {sel >= agentsV3.pipeline.length && <span className="ms-3 text-[#7891ac]">En continu</span>}
                </p>
                <p className={cn(display, "mt-2 text-4xl")}>{a.name}</p>
                <p className="mt-1 text-white/80">{a.role}</p>
                <p className={cn(muted, "mt-4 max-w-md text-[15px] leading-relaxed")}>{a.body}</p>
                <p className="mt-4 font-mono text-xs text-[#95bcff]">{a.log}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <TextLink href={agentsV3.link.href} className="mt-6">
            {agentsV3.link.label}
          </TextLink>
        </div>

        {/* the orbit */}
        <div
          className="relative mx-auto aspect-square w-full max-w-[38rem]"
          onMouseLeave={() => setHeld(false)}
        >
          <div aria-hidden className="absolute inset-[8%] rounded-full border border-white/10" />
          <div aria-hidden className="absolute inset-[22%] rounded-full border border-white/[0.06]" />
          <Orb className="absolute inset-[30%]" />

          <motion.ul style={{ rotate: reduce ? 0 : spin }} className="absolute inset-0">
            {list.map((ag, i) => {
              const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
              const img = agentImage(ag.name);
              const on = i === sel;
              return (
                <li
                  key={ag.name}
                  className="absolute"
                  style={{
                    left: `calc(50% + ${Math.cos(angle) * 42}%)`,
                    top: `calc(50% + ${Math.sin(angle) * 42}%)`,
                  }}
                >
                  <motion.button
                    type="button"
                    style={{ rotate: reduce ? 0 : counter }}
                    onMouseEnter={() => {
                      setHeld(true);
                      setSel(i);
                    }}
                    onFocus={() => {
                      setHeld(true);
                      setSel(i);
                    }}
                    onClick={() => {
                      setHeld(true);
                      setSel(i);
                    }}
                    aria-label={`${ag.name} — ${ag.role}`}
                    aria-pressed={on}
                    className={cn(
                      "block size-16 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border transition-all duration-500 sm:size-24",
                      on
                        ? "scale-110 border-[#95bcff] shadow-[0_0_40px_-4px_rgba(149,188,255,0.75)]"
                        : "border-white/15 opacity-70 hover:opacity-100",
                    )}
                  >
                    {img && <img src={img.src} alt="" loading="lazy" className="size-full object-cover" />}
                  </motion.button>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
