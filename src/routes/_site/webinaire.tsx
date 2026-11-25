import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GuideStop } from "@/components/layout/GuideBot";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { CalendarClock, User } from "lucide-react";
import { WebinarForm } from "@/components/blocks/WebinarForm";
import { RevealWords } from "@/components/fx/RevealWords";
import { webinar } from "@/config/site";
import { webinarMeta, webinarPage as copy } from "@/content/webinaire";
import { frDate } from "@/lib/format";

export const Route = createFileRoute("/_site/webinaire")({
  head: () => ({ meta: [{ title: webinarMeta.title }] }),
  component: WebinarRoute,
});

function WebinarRoute() {
  const iso = webinar.nextSessionISO;
  const date = iso
    ? frDate(iso, { dateStyle: "full", timeStyle: "short" })
    : copy.dateTbd;

  return (
    <GuideStop id="w-webinaire">
      <section className="relative overflow-hidden pt-28 pb-24 lg:pt-36 lg:pb-32">
        <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="section-label">{copy.label}</p>
            <RevealWords
              as="h1"
              immediate
              text={copy.title}
              highlight={copy.highlight}
              className="mt-6 h1-display text-foreground"
            />
            <p className="mt-6 max-w-xl text-muted-foreground">{copy.lead}</p>

            {/* next session: an "on air" slate, dark, with a live countdown */}
            <div className="theme-dark relative mt-10 overflow-hidden rounded-2xl border border-border bg-background p-6 sm:p-7">
              <span
                aria-hidden
                className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-primary/25 blur-3xl"
              />
              <div className="relative flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-destructive px-2.5 py-1 text-xs font-bold tracking-wider text-destructive-foreground uppercase">
                  <span
                    className="size-1.5 rounded-full bg-current motion-safe:animate-pulse"
                    aria-hidden
                  />
                  {copy.liveLabel}
                </span>
                <span className="section-label text-muted-foreground">
                  {copy.nextLabel}
                </span>
                <Equalizer className="ms-auto" />
              </div>
              <p className="relative mt-5 flex items-center gap-3 text-2xl font-bold text-foreground first-letter:uppercase sm:text-3xl">
                <CalendarClock
                  className="size-6 shrink-0 text-primary"
                  aria-hidden
                />
                {date}
              </p>
              <p className="relative mt-2 text-xs text-muted-foreground">
                {copy.durationLabel}
              </p>
              {iso ? (
                <Countdown iso={iso} labels={copy.countdown} />
              ) : (
                <p className="relative mt-4 text-sm text-muted-foreground">
                  {copy.dateTbdNote}
                </p>
              )}
            </div>

            {/* agenda as a timecode run-sheet */}
            <h2 className="section-label mt-14 text-muted-foreground">
              {copy.agendaTitle}
            </h2>
            <RunSheet items={copy.agenda} />

            <h2 className="section-label mt-14 text-muted-foreground">
              {copy.speakerTitle}
            </h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="flex size-16 items-center justify-center rounded-full border border-dashed border-border bg-foreground/[0.03]">
                <User className="size-6 text-muted-foreground" aria-hidden />
              </span>
              <div>
                <p className="text-lg font-bold text-foreground">
                  {copy.speakerName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {copy.speakerRole}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="section-label mb-4 text-muted-foreground">
                {copy.formTitle}
              </p>
              <WebinarForm session={iso || "tbd"} labels={copy} />
            </div>
          </div>
        </div>
      </section>
    </GuideStop>
  );
}

/* ─────────────────────────── pieces ─────────────────────────── */

/** Five bars bouncing like a sound meter (static when motion is reduced). */
function Equalizer({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span
      aria-hidden
      className={`flex h-5 items-end gap-0.5 ${className ?? ""}`}
    >
      {[0.6, 1, 0.45, 0.85, 0.55].map((h, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-primary"
          style={{ height: `${h * 100}%` }}
          animate={reduce ? {} : { scaleY: [1, 0.35, 0.9, 0.5, 1] }}
          transition={{
            duration: 0.9 + i * 0.12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

/** Days / hours / minutes / seconds until the session (blank until mounted). */
function Countdown({
  iso,
  labels,
}: {
  iso: string;
  labels: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    started: string;
  };
}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return <div className="relative mt-5 h-16" />;
  const left = Math.max(0, new Date(iso).getTime() - now);
  if (left === 0)
    return (
      <p className="relative mt-5 font-bold text-primary">{labels.started}</p>
    );
  const parts = [
    { v: Math.floor(left / 86_400_000), l: labels.days },
    { v: Math.floor(left / 3_600_000) % 24, l: labels.hours },
    { v: Math.floor(left / 60_000) % 60, l: labels.minutes },
    { v: Math.floor(left / 1000) % 60, l: labels.seconds },
  ];
  return (
    <div className="relative mt-5 flex gap-2 sm:gap-3" aria-live="off">
      {parts.map((p) => (
        <div
          key={p.l}
          className="min-w-[64px] rounded-xl border border-border bg-foreground/[0.04] px-3 py-2 text-center"
        >
          <p className="text-2xl font-bold text-foreground tabular-nums">
            {String(p.v).padStart(2, "0")}
          </p>
          <p className="text-[10px] tracking-wider text-muted-foreground uppercase">
            {p.l}
          </p>
        </div>
      ))}
    </div>
  );
}

/** The agenda as a timecode run-sheet; a playhead line fills down as you read. */
function RunSheet({
  items,
}: {
  items: readonly { time: string; title: string; body: string }[];
}) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  return (
    <ol ref={ref} className="relative mt-4 border-t border-border">
      <span
        aria-hidden
        className="absolute top-0 bottom-0 left-[27px] w-px bg-border"
      />
      <motion.span
        aria-hidden
        className="absolute top-0 bottom-0 left-[27px] w-px origin-top bg-primary"
        style={reduce ? {} : { scaleY: p }}
      />
      {items.map((a, i) => (
        <motion.li
          key={a.time}
          className="relative grid grid-cols-[56px_1fr] gap-4 border-b border-border py-5"
          initial={reduce ? false : { opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ delay: i * 0.06 }}
        >
          <span className="relative z-10 mt-0.5 h-fit justify-self-start rounded-md bg-background px-1.5 py-0.5 font-mono text-xs text-primary ring-1 ring-primary/30">
            {a.time}
          </span>
          <div>
            <h3 className="text-lg font-bold text-foreground">{a.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{a.body}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
