import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowDown, X } from "lucide-react";
import type { BotPose } from "@/components/three/AmnayBot";
import { use3DSupport } from "@/components/three/support";
import { botImages, type BotPose as ImagePose } from "@/config/images";
import { site } from "@/config/site";
import { guideCopy, guideStops } from "@/content/guide";
import { scrollToElement } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const GuideScene = lazy(() => import("@/components/three/GuideScene"));

const STORAGE_KEY = "amnay_guide_off";
const MARGIN = 16;
/** No scroll, no pointer for this long → the guide dozes off. */
const SLEEP_AFTER_MS = 14000;

/** Wrap a page section to give the guide a stop there (content: src/content/guide.ts). */
export function GuideStop({ id, children }: { id: string; children: ReactNode }) {
  return <div data-guide={id}>{children}</div>;
}

/** 2D stand-in when real-time 3D is off (reduced motion, no WebGL, low-power phone). */
const POSE_IMAGE: Partial<Record<BotPose, ImagePose>> = {
  wave: "salut",
  thumbsUp: "pouce",
  confused: "perdu",
  sleep: "dort",
};

/* ─────────────────────────── hooks ─────────────────────────── */

function useViewport() {
  const [vp, setVp] = useState({ w: 1280, mobile: false });
  useEffect(() => {
    const update = () => setVp({ w: window.innerWidth, mobile: window.innerWidth < 768 });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return vp;
}

/** Which <GuideStop> is under the reading line (60 % down the screen), once settled. */
function useActiveStop() {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    let raf = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    let pending: string | null | undefined;
    const check = () => {
      raf = 0;
      const line = window.innerHeight * 0.6;
      let found: string | null = null;
      document.querySelectorAll<HTMLElement>("[data-guide]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom >= line) found = el.dataset["guide"] ?? null;
      });
      // commit only once the section stays under the line (fast scrolls and
      // smooth-scroll jumps would otherwise send the guide back and forth)
      if (found === pending) return;
      pending = found;
      clearTimeout(settle);
      settle = setTimeout(() => setActive(found), 250);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // safety net: pages hydrate after the layout, and the first scroll can be missed
    const poll = setInterval(check, 1000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearInterval(poll);
      clearTimeout(settle);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

/** The cookie banner shares the bottom corners: wait until it has been answered. */
function useConsentGiven() {
  const [given, setGiven] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        return !!window.localStorage.getItem(site.consentKey);
      } catch {
        return true;
      }
    };
    if (read()) {
      setGiven(true);
      return;
    }
    const t = setInterval(() => {
      if (read()) {
        setGiven(true);
        clearInterval(t);
      }
    }, 800);
    return () => clearInterval(t);
  }, []);
  return given;
}

/** Dozes off after a long pause; says hello again on the first sign of life. */
function useDrowsy(enabled: boolean) {
  const [asleep, setAsleep] = useState(false);
  const [justWoke, setJustWoke] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let t = setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
    let wake: ReturnType<typeof setTimeout> | undefined;
    const poke = () => {
      clearTimeout(t);
      setAsleep((was) => {
        if (was) {
          setJustWoke(true);
          clearTimeout(wake);
          wake = setTimeout(() => setJustWoke(false), 2600);
        }
        return false;
      });
      t = setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
    };
    const events = ["scroll", "pointermove", "keydown", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, poke, { passive: true }));
    return () => {
      clearTimeout(t);
      clearTimeout(wake);
      events.forEach((e) => window.removeEventListener(e, poke));
    };
  }, [enabled]);
  return { asleep, justWoke };
}

/** True while the pointer is over a call-to-action button (data-cta). */
function useCtaHover() {
  const [hover, setHover] = useState(false);
  useEffect(() => {
    const over = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest("[data-cta]") : null;
      setHover(!!el);
    };
    document.addEventListener("pointerover", over, { passive: true });
    return () => document.removeEventListener("pointerover", over);
  }, []);
  return hover;
}

/** Types a line out, character by character (instant under reduced motion). */
function useTyped(text: string, run: boolean) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run || reduce) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) clearInterval(t);
    }, 22);
    return () => clearInterval(t);
  }, [text, run, reduce]);
  return text.slice(0, n);
}

/* ─────────────────────────── guide ─────────────────────────── */

/**
 * The Amnay agent as a guide that travels down the page with the visitor.
 * Physical feel, no state jumps:
 *  - flies corner to corner on a curved path that follows the spring (no keyframes),
 *    leaving copper sparkles behind, banking into the turn (3D) and squashing on landing;
 *  - trails the scroll with inertia and leans with its speed;
 *  - types its line, gives a thumbs-up over call-to-action buttons,
 *    dozes off when nothing happens and says hello when you come back.
 * Click it for the next section; hide it for the session with the ×.
 */
export function GuideBot() {
  const reduce = useReducedMotion();
  const can3D = use3DSupport();
  const { w, mobile } = useViewport();
  const activeId = useActiveStop();
  const consent = useConsentGiven();
  const ctaHover = useCtaHover();
  const [off, setOff] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      setOff(sessionStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      /* private mode */
    }
  }, []);

  const stop = activeId ? guideStops[activeId] : undefined;
  const visible = mounted && consent && !off && !!stop && !stop.hidden;
  const { asleep, justWoke } = useDrowsy(visible);
  const side = stop?.side ?? "right";
  const size = mobile ? 76 : 132;

  // what it does right now (moments override the section pose)
  const pose: BotPose = asleep
    ? "sleep"
    : justWoke
      ? "wave"
      : ctaHover && !mobile
        ? "thumbsUp"
        : (stop?.pose ?? "idle");
  const line = asleep ? guideCopy.asleep : justWoke ? guideCopy.awake : (stop?.say ?? "");

  /* ── flight: x springs to the corner, y follows an arc of the progress ── */
  const targetX = side === "left" ? MARGIN : w - size - MARGIN;
  const x = useMotionValue(targetX);
  const from = useRef(targetX);
  const to = useRef(targetX);
  const [flying, setFlying] = useState(false);
  const placed = useRef(false);

  useEffect(() => {
    if (!mounted) return;
    if (!placed.current || reduce) {
      x.set(targetX);
      from.current = to.current = targetX;
      placed.current = true;
      return;
    }
    from.current = x.get();
    to.current = targetX;
    const long = Math.abs(targetX - from.current) > 200;
    if (long) setFlying(true);
    const a = animate(x, targetX, long
      ? { type: "spring", stiffness: 42, damping: 13, mass: 1.1 }
      : { type: "spring", stiffness: 120, damping: 20 });
    a.then(() => setFlying(false));
    return () => a.stop();
  }, [targetX, mounted, reduce, x]);

  const arcHeight = mobile ? 70 : 150;
  const arcY = useTransform(x, (v) => {
    const span = to.current - from.current;
    if (Math.abs(span) < 1) return 0;
    const p = Math.min(1, Math.max(0, (v - from.current) / span));
    return -Math.sin(p * Math.PI) * arcHeight;
  });

  /* ── scroll inertia: lags behind fast scrolls, settles back ── */
  const { scrollY } = useScroll();
  const scrollVel = useVelocity(scrollY);
  const lag = useSpring(
    useTransform(scrollVel, (v) => Math.max(-46, Math.min(46, -v * 0.025))),
    { stiffness: 90, damping: 18 },
  );
  const y = useTransform([arcY, lag] as const, ([a, l]: number[]) => (a ?? 0) + (reduce ? 0 : (l ?? 0)));
  const travelVel = useVelocity(x);

  /* ── copper sparkles behind it while it flies ── */
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  const sparkId = useRef(0);
  const lastSpark = useRef(0);
  useMotionValueEvent(x, "change", (v) => {
    if (!flying || reduce) return;
    const now = performance.now();
    if (now - lastSpark.current < 45) return;
    lastSpark.current = now;
    const id = ++sparkId.current;
    const jitter = (Math.random() - 0.5) * size * 0.3;
    setSparks((s) => [...s.slice(-22), { id, x: v + size / 2, y: arcY.get() + size * 0.62 + jitter }]);
    setTimeout(() => setSparks((s) => s.filter((p) => p.id !== id)), 750);
  });

  /* ── bubble: new line on each section / moment ── */
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    setQuiet(false);
    if (!mobile) return;
    // phones: the bubble covers content, so it says its line and then fades
    const t = setTimeout(() => setQuiet(true), 4500);
    return () => clearTimeout(t);
  }, [line, mobile]);
  const showBubble = visible && !flying && !quiet && !!line;
  const typed = useTyped(line, showBubble);

  const hide = () => {
    setOff(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* private mode */
    }
  };

  const nextStop = useCallback(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-guide]"));
    const i = els.findIndex((el) => el.dataset["guide"] === activeId);
    const next = els[i + 1];
    if (next) scrollToElement(next, { instant: !!reduce });
  }, [activeId, reduce]);

  if (!mounted) return null;
  const bottom = mobile ? 92 : 20;

  return (
    <>
      {/* sparkle trail (behind the bot) */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 z-30" style={{ bottom, height: size }}>
        {sparks.map((p) => (
          <motion.span
            key={p.id}
            className="absolute size-2.5 rounded-full bg-[#95bcff] shadow-[0_0_14px_3px_rgba(149,188,255,0.6)]"
            style={{ left: p.x, top: p.y }}
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 0.2, y: 18 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        ))}
      </div>

      <motion.div
        className="pointer-events-none fixed left-0 z-40"
        style={{ x, y, width: size, height: size, bottom }}
        initial={false}
        animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.5 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
      >
        <div className="relative size-full">
          {/* speech bubble, toward the middle of the page */}
          <AnimatePresence mode="wait">
            {showBubble && (
              <motion.div
                key={line}
                className={cn(
                  "pointer-events-auto absolute bottom-[88%] w-[min(260px,70vw)]",
                  side === "right" ? "right-[40%]" : "left-[40%]",
                )}
                initial={reduce ? false : { opacity: 0, y: 12, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.92 }}
                transition={{ type: "spring", stiffness: 380, damping: 26 }}
                style={{ transformOrigin: side === "right" ? "bottom right" : "bottom left" }}
              >
                <div className="relative rounded-xl border border-border bg-card py-3 ps-4 pe-9 text-sm leading-snug text-foreground shadow-elevated">
                  {/* full line reserves the size; the typed part is drawn over it */}
                  <span className="invisible">{line}</span>
                  <span className="absolute inset-0 py-3 ps-4 pe-9">
                    {typed}
                    {typed.length < line.length && (
                      <span className="ms-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-primary" />
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={hide}
                    aria-label={guideCopy.hide}
                    className="absolute end-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -bottom-[7px] size-3 rotate-45 border-e border-b border-border bg-card",
                      side === "right" ? "right-6" : "left-6",
                    )}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* soft copper halo under it while it flies */}
          <motion.span
            aria-hidden
            className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(149,188,255,0.35),transparent_70%)]"
            animate={{ opacity: flying ? 1 : 0, scale: flying ? 1.2 : 0.8 }}
            transition={{ duration: 0.4 }}
          />

          {/* the bot: click for the next section */}
          <button
            type="button"
            onClick={nextStop}
            aria-label={guideCopy.next}
            tabIndex={visible ? 0 : -1}
            className="pointer-events-auto group absolute inset-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {can3D ? (
              <Suspense fallback={<StillBot pose={pose} />}>
                <GuideScene pose={pose} side={side} motion={{ scrollVel, travelVel }} />
              </Suspense>
            ) : (
              <StillBot pose={pose} />
            )}
            <span
              aria-hidden
              className="absolute -bottom-1 left-1/2 inline-flex size-6 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-card text-accent-ink opacity-0 shadow-elevated transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <ArrowDown className="size-3.5" />
            </span>
          </button>
        </div>
      </motion.div>
    </>
  );
}

function StillBot({ pose }: { pose: BotPose }) {
  const img = botImages[POSE_IMAGE[pose] ?? "salut"];
  return (
    <img
      src={img.src}
      width={img.width}
      height={img.height}
      alt=""
      draggable={false}
      className="mask-radial-soft absolute inset-0 size-full object-contain select-none"
    />
  );
}
