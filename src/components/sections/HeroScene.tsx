import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ScanLine, ShieldCheck } from "lucide-react";
import { FloatingPaper } from "@/components/fx/Paper";
import { useFinePointer, useLoop, useTicker } from "@/components/fx/hooks";
import { LoopVideo } from "@/components/shared/LoopVideo";
import { ScoreBadge } from "@/components/shared/ScoreBadge";
import { heroImages } from "@/config/images";
import type { HeroData } from "./Hero";

/*
 * Positions of the hologram panel in the illustration, as % of each file, so the
 * chips stay glued to it whatever the screen size (the box keeps the file ratio).
 *   desktop file 1679×937: panel centre x 75.6%, top edge 23.7%, bottom 52%
 *   mobile crop  900×1000: panel centre x 61%,   top edge 23.7%, bottom 52%
 */
/**
 * Home hero visual: the user relaxes while his Amnay agent projects scored
 * tenders. Desktop: full-height illustration on the right, under the copy,
 * with mouse parallax (image and chips at two depths). Mobile: a card below
 * the copy. One <picture>, so only one file is downloaded per screen size.
 */
export function HeroScene({ hero }: { hero: HeroData }) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const parallax = fine && !reduce;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 18 });
  const sy = useSpring(py, { stiffness: 50, damping: 18 });
  const imgX = useTransform(sx, (v) => v * -14);
  const imgY = useTransform(sy, (v) => v * -10);
  const chipX = useTransform(sx, (v) => v * 22);
  const chipY = useTransform(sy, (v) => v * 16);

  useEffect(() => {
    if (!parallax) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax, px, py]);

  const [status, setStatus] = useState(0);
  useTicker(run && !reduce, 2600, () => setStatus((i) => (i + 1) % hero.statusLines.length));

  return (
    <div
      ref={ref}
      className="relative mx-auto mt-12 w-full max-w-md px-4 sm:px-6 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:end-0 lg:mt-0 lg:flex lg:w-[min(82vw,1480px)] lg:max-w-none lg:items-center lg:px-0"
    >
      <div
        className="relative w-full overflow-hidden rounded-2xl border border-border aspect-[900/1000] lg:aspect-[1679/937] lg:overflow-visible lg:rounded-none lg:border-0"
      >
        {/* illustration (back layer) */}
        <motion.div
          className="absolute inset-0"
          style={parallax ? { x: imgX, y: imgY, scale: 1.03 } : {}}
        >
          <picture>
            <source
              media="(min-width: 1024px)"
              srcSet={heroImages.desktop.src}
              width={heroImages.desktop.width}
              height={heroImages.desktop.height}
            />
            <img
              src={heroImages.mobile.src}
              width={heroImages.mobile.width}
              height={heroImages.mobile.height}
              alt={heroImages.desktop.alt}
              fetchPriority="high"
              loading="eager"
              draggable={false}
              className="hero-scene-img block size-full object-cover select-none"
            />
          </picture>
          {/* mobile: same crop as the portrait still, so the chips stay on the panel */}
          <LoopVideo
            src={heroImages.desktop.video.src}
            className="hero-scene-img object-[90%_50%] lg:object-center"
          />
        </motion.div>

        {/* live chips glued to the hologram (front layer) */}
        <motion.div
          aria-hidden
          className="absolute inset-0"
          style={parallax ? { x: chipX, y: chipY } : {}}
        >
          {/* tender pages drifting toward the agent, at three depths (desktop) */}
          <div className="hidden lg:block">
            <FloatingPaper className="top-[8%] left-[52%] w-12" depth={0.6} blur={1.6} rotate={{ x: 20, y: 30, z: -16 }} delay={0.4} />
            <FloatingPaper className="top-[64%] left-[62%] w-11" depth={1.2} blur={0.5} rotate={{ x: -14, y: -26, z: 10 }} delay={1.6} />
            <FloatingPaper className="top-[74%] left-[88%] w-14" depth={2.2} blur={1.2} rotate={{ x: 26, y: -18, z: 18 }} delay={0.9} />
          </div>

          {/* above the panel: the best tender, scored */}
          <motion.div
            className="absolute top-[23.7%] left-[61%] -translate-x-1/2 -translate-y-[115%] lg:left-[75.6%]"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card/95 py-2 ps-2 pe-3.5 shadow-elevated backdrop-blur-md">
              <ScoreBadge score={hero.sequence.score} />
              <div className="leading-tight">
                <p className="type-meta whitespace-nowrap text-muted-foreground">
                  {hero.rows[0]?.ref}
                </p>
                <p className="flex items-center gap-1 text-[13px] font-bold whitespace-nowrap text-foreground">
                  <ShieldCheck className="size-3.5 text-success" aria-hidden />
                  {hero.sequence.eligible}
                </p>
              </div>
            </div>
          </motion.div>

          {/* under the panel: what the agent is doing right now */}
          <motion.div
            className="absolute top-[54%] left-[61%] -translate-x-1/2 lg:left-[75.6%]"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card/95 px-3 py-2 shadow-elevated backdrop-blur-md">
              <ScanLine className="size-4 shrink-0 text-primary" aria-hidden />
              <span className="relative block h-5 w-[214px] overflow-hidden sm:w-[236px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={status}
                    className="type-meta absolute inset-0 truncate leading-5 text-foreground"
                    initial={reduce ? false : { y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -14, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {hero.statusLines[status]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
