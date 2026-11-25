import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { createFileRoute } from "@tanstack/react-router";
import { GuideStop } from "@/components/layout/GuideBot";
import { Check } from "lucide-react";
import { BookingArea, DemoForm } from "@/components/blocks/DemoForm";
import { RevealWords } from "@/components/fx/RevealWords";
import { AgentPortrait } from "@/components/shared/AgentPortrait";
import { MascotImage } from "@/components/shared/Mascot";
import type { AgentKey } from "@/config/images";
import { botImages, mascotsOnLight } from "@/config/images";
import { demoFormCopy } from "@/content/blocks";
import { demoMeta, demoPage } from "@/content/demo";
import { getSegment } from "@/content/segments";
import { fill } from "@/lib/format";

type DemoSearch = { offre?: string; segment?: string };

export const Route = createFileRoute("/_site/demo")({
  validateSearch: (search: Record<string, unknown>): DemoSearch => ({
    ...(typeof search["offre"] === "string" ? { offre: search["offre"] } : {}),
    ...(typeof search["segment"] === "string"
      ? { segment: search["segment"] }
      : {}),
  }),
  head: () => ({ meta: [{ title: demoMeta.title }] }),
  component: DemoRoute,
});

function DemoRoute() {
  const { offre, segment } = Route.useSearch();
  const [slot, setSlot] = useState<string | null>(null);

  const offerName = offre ? (demoPage.offerLabels[offre] ?? offre) : undefined;
  const segmentName = segment
    ? (getSegment(segment)?.name ?? segment)
    : undefined;
  const contextLabels = [
    offerName && fill(demoFormCopy.offerTag, { offre: offerName }),
    segmentName && fill(demoFormCopy.segmentTag, { segment: segmentName }),
  ].filter((l): l is string => Boolean(l));

  return (
    <GuideStop id="d-demo">
      <section className="relative overflow-hidden pt-28 pb-24 lg:pt-36 lg:pb-32">
        <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
          {/* value */}
          <div className="lg:col-span-6">
            <div className="flex items-end justify-between gap-4">
              <p className="section-label pb-6">{demoPage.label}</p>
              {mascotsOnLight && (
                <MascotImage
                  image={botImages.salut}
                  priority
                  float
                  sizes="(min-width: 1024px) 192px, 144px"
                  className="-mt-14 -mb-8 w-36 shrink-0 sm:w-40 lg:w-48"
                />
              )}
            </div>
            <RevealWords
              as="h1"
              immediate
              text={demoPage.pitch}
              highlight={demoPage.pitchHighlight}
              className="h1-display mt-6 text-foreground"
            />
            {offerName && (
              <p className="mt-6 inline-flex rounded-md bg-secondary px-3 py-1.5 text-xs font-bold text-foreground">
                {fill(demoPage.offerBanner, { offre: offerName })}
              </p>
            )}
            <p className="section-label mt-10 text-muted-foreground">
              {demoPage.seeLabel}
            </p>
            <Storyboard
              bullets={demoPage.bullets}
              total={demoPage.durationLabel}
            />

            <p className="section-label mt-12 text-muted-foreground">
              {demoPage.bookingTitle}
            </p>
            <div className="mt-4 max-w-md">
              <BookingArea slot={slot} onSlot={setSlot} />
            </div>
          </div>

          {/* form */}
          <div className="lg:col-span-6 lg:ps-6">
            <div className="lg:sticky lg:top-28">
              <p className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="size-3.5 text-success" aria-hidden />
                {demoPage.formTitle}
              </p>
              <motion.div
                className="relative"
                initial={{ opacity: 0, y: 30, rotateX: 8 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformPerspective: 1200 }}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-primary/10 blur-3xl"
                />
                <DemoForm
                  slot={slot}
                  context={{
                    ...(offre ? { offre } : {}),
                    ...(segment ? { segment } : {}),
                  }}
                  contextLabels={contextLabels}
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </GuideStop>
  );
}

/* ─────────────────────────── what you'll see: a 30-minute storyboard ─────────────────────────── */

const STORY_AGENTS: readonly AgentKey[] = ["eclaireur", "lecteur", "redacteur"];

/**
 * The demo's three moments on one 30-minute bar. A playhead loops along it and
 * lights up each moment in turn, with the agent that does that part.
 */
function Storyboard({
  bullets,
  total,
}: {
  bullets: readonly string[];
  total: string;
}) {
  const reduce = useReducedMotion();
  const n = bullets.length;
  const cycle = 3.2 * n;
  return (
    <div className="mt-5">
      {/* the bar */}
      <div aria-hidden className="relative">
        <div className="flex h-2 gap-1">
          {bullets.map((b, i) => (
            <span
              key={b}
              className="relative flex-1 overflow-hidden rounded-full bg-foreground/[0.08]"
            >
              <motion.span
                className="absolute inset-0 origin-left rounded-full bg-primary"
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={
                  reduce
                    ? { scaleX: 1 }
                    : {
                        scaleX: [0, 0, 1, 1, 0],
                      }
                }
                transition={
                  reduce
                    ? {}
                    : {
                        duration: cycle,
                        repeat: Infinity,
                        ease: "linear",
                        times: [0, i / n, (i + 1) / n, 0.97, 1],
                      }
                }
              />
            </span>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>0</span>
          <span>{total}</span>
        </div>
      </div>
      <ol className="mt-4 space-y-3">
        {bullets.map((b, i) => (
          <motion.li
            key={b}
            className="flex items-center gap-4 rounded-xl px-3 py-2"
            animate={
              reduce
                ? {}
                : {
                    backgroundColor: [
                      "rgba(44,86, 151,0)",
                      "rgba(44,86, 151,0)",
                      "rgba(44,86, 151,0.08)",
                      "rgba(44,86, 151,0)",
                    ],
                  }
            }
            transition={
              reduce
                ? {}
                : {
                    duration: cycle,
                    repeat: Infinity,
                    ease: "linear",
                    times: [0, i / n, (i + 0.5) / n, Math.min((i + 1) / n, 1)],
                  }
            }
          >
            <AgentPortrait
              agent={STORY_AGENTS[i] ?? "eclaireur"}
              frame="tile"
              className="w-12 shrink-0"
            />
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs text-foreground ring-1 ring-primary/30">
              {i + 1}
            </span>
            <span className="text-foreground">{b}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
