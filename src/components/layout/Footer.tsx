import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUp, ArrowUpRight, Mail, Phone } from "lucide-react";
import { useFinePointer } from "@/components/fx/hooks";
import { PoseBot3D } from "@/components/three/Scenes";
import { ChevronDeco } from "@/components/brand/ChevronDeco";
import { Logo } from "@/components/brand/Logo";
import { DemoCta, TrialCta } from "@/components/fx/Cta";
import { AppLink } from "@/components/shared/AppLink";
import { contacts, offices } from "@/config/site";
import { cta, footer } from "@/content/common";
import { footerColumns } from "@/content/navigation";

const footerCta = {
  label: "Prêt à essayer ?",
  title: "Votre première veille en 10 minutes.",
  text: "Inscription, critères, mémoires gagnés : l'Éclaireur se met au travail aussitôt.",
  note: "14 jours · 150 crédits offerts · sans carte bancaire",
  credit: "Conçu par IZEMX",
  backToTop: "Haut de page",
  wordmark: "AMNAY",
  localTime: "heure locale",
};

export function Footer() {
  const reduce = useReducedMotion();
  const toTop = () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });

  return (
    <footer className="theme-dark relative overflow-hidden">
      {/* brand chevrons, tone on tone, at the edges and away from text */}
      <ChevronDeco shape="up" className="absolute -end-24 -top-10 hidden w-[420px] lg:block" />
      <ChevronDeco shape="down" className="absolute -start-28 bottom-16 hidden w-[360px] lg:block" />

      {/* ── CTA band ── */}
      <div className="relative mx-auto w-full max-w-7xl px-4 pt-16 sm:px-6">
        <div className="relative overflow-hidden rounded-xl border border-border bg-card p-8 sm:p-12">
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-xl">
              <p className="section-label">{footerCta.label}</p>
              <h2 className="h2-display mt-3 text-foreground">
                {footerCta.title}
              </h2>
              <p className="mt-3 text-muted-foreground">{footerCta.text}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <TrialCta size="lg" surface="footer">
                  {cta.trial}
                </TrialCta>
                <DemoCta size="lg" surface="footer">
                  {cta.demo}
                </DemoCta>
              </div>
              <p className="type-meta mt-4 text-muted-foreground">{footerCta.note}</p>
            </div>
            <FollowingBot />
          </div>
        </div>
      </div>

      {/* ── Main ── */}
      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.3fr_2.4fr]">
        <div>
          <Logo theme="dark" height={40} className="-ms-2" />
          <p className="h3-card mt-5 max-w-xs text-foreground">
            {footer.promise}
          </p>
          {/* "Une solution IZEMX": plain text only, never a logo lockup. */}
          <p className="mt-4 text-sm text-muted-foreground">{footer.solutionLine}</p>

          <p className="type-label mt-8 tracking-[0.08em] text-muted-foreground uppercase">
            {footer.contactTitle}
          </p>
          <div className="mt-3 space-y-2">
            <a
              href={`mailto:${contacts.email}`}
              className="group flex min-h-11 items-center gap-2.5 text-sm text-foreground transition-colors hover:text-primary"
            >
              <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-foreground/[0.03] transition-colors group-hover:border-primary/40">
                <Mail className="size-4" aria-hidden />
              </span>
              {contacts.email}
            </a>
            {contacts.phone && (
              <a
                href={`tel:${contacts.phone.replace(/\s/g, "")}`}
                className="group flex min-h-11 items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-foreground/[0.03] transition-colors group-hover:border-primary/40">
                  <Phone className="size-4" aria-hidden />
                </span>
                {contacts.phone}
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {footerColumns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="section-label">
                {col.title}
              </h3>
              <ul className="mt-3 space-y-0.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <AppLink
                      href={l.href}
                      className="group inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                      <ArrowUpRight
                        aria-hidden
                        className="size-3.5 -translate-x-1 translate-y-0.5 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                      />
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* ── Offices: one line, three cities, live local time ── */}
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <p className="type-label tracking-[0.08em] text-muted-foreground uppercase">{footer.officesTitle}</p>
        <OfficesLine />
      </div>

      {/* ── Bottom bar ── */}
      <div className="relative mt-16 border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 sm:flex-row sm:items-center sm:px-6">
          <p className="type-meta text-muted-foreground">{footer.copyright}</p>
          <div className="flex items-center gap-4">
            <span className="type-meta text-muted-foreground">
              {footerCta.credit}
            </span>
            <BackToTop onClick={toTop} label={footerCta.backToTop} />
          </div>
        </div>
      </div>

      {/* ── Giant wordmark, letters rising in ── */}
      <Wordmark text={footerCta.wordmark} />
    </footer>
  );
}

/* ─────────────────────────── pieces ─────────────────────────── */

/** The waving bot leans toward the cursor (desktop), floats otherwise. */
function FollowingBot() {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 14 });
  const sy = useSpring(py, { stiffness: 60, damping: 14 });
  const rotateY = useTransform(sx, [-1, 1], [-18, 18]);
  const rotateX = useTransform(sy, [-1, 1], [12, -12]);
  const x = useTransform(sx, [-1, 1], [-10, 10]);
  useEffect(() => {
    if (!fine || reduce) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      px.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2))));
      py.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2))));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, reduce, px, py]);
  return (
    <div ref={ref} className="mx-auto hidden [perspective:700px] md:block">
      <motion.div style={reduce ? {} : { rotateX, rotateY, x }}>
        {/* the 3D cube waving: sits cleanly on the dark band (no image background) */}
        <PoseBot3D pose="wave" popIn className="size-60 lg:size-80" />
      </motion.div>
    </div>
  );
}

/** Local time in a city, ticking every 20 s (blank until mounted, to match SSR). */
function useClock(tz: string) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: tz });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, [tz]);
  return time;
}

function OfficesLine() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mt-6">
      {/* the route between offices */}
      <svg
        aria-hidden
        viewBox="0 0 1000 60"
        preserveAspectRatio="none"
        className="absolute inset-x-[16%] top-[13px] hidden h-14 w-[68%] overflow-visible sm:block"
      >
        <path
          id="office-route"
          d="M0 4 Q 250 54, 500 4 T 1000 4"
          fill="none"
          stroke="var(--primary)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="5 7"
          vectorEffect="non-scaling-stroke"
        />
        {!reduce && (
          <circle r="5" fill="var(--primary)">
            <animateMotion dur="6s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear">
              <mpath href="#office-route" />
            </animateMotion>
          </circle>
        )}
      </svg>
      <ul className="relative grid gap-8 sm:grid-cols-3">
        {offices.map((o, i) => (
          <motion.li
            key={o.city}
            className="flex flex-col sm:items-center sm:text-center"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12 }}
          >
            <Office {...o} />
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function Office({ city, address, tz }: { city: string; address: string; tz: string }) {
  const time = useClock(tz);
  return (
    <>
      <span className="relative flex size-7 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/25 [animation-duration:2.4s]" />
        <span className="relative size-3 rounded-full border-2 border-background bg-primary ring-2 ring-primary/40" />
      </span>
      <p className="mt-3 text-lg font-bold text-foreground">{city}</p>
      <p className="mt-0.5 text-2xl font-bold tabular-nums text-primary" suppressHydrationWarning>
        {time ?? "--:--"}
        <span className="ms-1.5 text-xs font-normal text-muted-foreground">{footerCta.localTime}</span>
      </p>
      <p className="mt-1 max-w-[240px] text-sm text-muted-foreground">{address}</p>
    </>
  );
}

/** Round "back to top" button whose ring fills with the scroll. */
function BackToTop({ onClick, label }: { onClick: () => void; label: string }) {
  const { scrollYProgress } = useScroll();
  const R = 17;
  const C = 2 * Math.PI * R;
  const offset = useTransform(scrollYProgress, [0, 1], [C, 0]);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="group relative inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
    >
      <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 size-full -rotate-90">
        <circle cx="20" cy="20" r={R} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
        <motion.circle
          cx="20"
          cy="20"
          r={R}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={C}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <ArrowUp className="size-4 transition-transform group-hover:-translate-y-0.5" aria-hidden />
    </button>
  );
}

/** Huge outlined wordmark across the bottom; letters rise in, fill on hover. */
function Wordmark({ text }: { text: string }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="relative -mt-2 overflow-hidden select-none">
      <p className="group mx-auto flex max-w-7xl justify-between px-4 text-[23vw] leading-[0.8] font-bold tracking-tight sm:px-6 xl:text-[300px]">
        {text.split("").map((ch, i) => (
          <motion.span
            key={i}
            className="block translate-y-[18%] text-transparent transition-[color] duration-500 [-webkit-text-stroke:1.5px_rgba(149,188, 255,0.35)] group-hover:text-primary/15"
            initial={reduce ? false : { y: "70%", opacity: 0 }}
            whileInView={{ y: "18%", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            {ch}
          </motion.span>
        ))}
      </p>
    </div>
  );
}