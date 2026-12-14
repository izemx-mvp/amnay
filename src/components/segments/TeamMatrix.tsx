import { useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { AlertTriangle, Check, UserRound } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { TeamMatrixSection } from "@/content/segments";
import { fill } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageChip, SectionShell } from "./shared";
import { ease, type SectionProps } from "./utils";

const ROW = 76;
const GAP = 12;

type Cv = TeamMatrixSection["team"][number];
type Slot = { req: string; page: number; cv: Cv | undefined };
type Span = {
  req: TeamMatrixSection["required"][number];
  start: number;
  size: number;
  covered: number;
};

/** Lays the CVs out against the required profiles: one slot per required person. */
function layout(s: TeamMatrixSection) {
  const slots: Slot[] = [];
  const spans: Span[] = [];
  for (const req of s.required) {
    const cvs = s.team.filter((t) => t.match === req.id);
    const size = Math.max(req.count, cvs.length);
    spans.push({ req, start: slots.length, size, covered: Math.min(cvs.length, req.count) });
    for (let k = 0; k < size; k++) slots.push({ req: req.id, page: req.page, cv: cvs[k] });
  }
  return { slots, spans };
}

const center = (k: number) => k * (ROW + GAP) + ROW / 2;

/** Bureaux d'études: required profiles from the CPS matched against the firm's CVs. */
export function TeamMatrix({ index, section: s }: SectionProps<TeamMatrixSection>) {
  const { slots, spans } = layout(s);
  const [focus, setFocus] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  const drawn = inView || !!reduce;
  const clipId = `team-lines-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;

  const total = s.required.reduce((n, r) => n + r.count, 0);
  const ok = spans.reduce((n, sp) => n + sp.covered, 0);
  const height = slots.length * ROW + (slots.length - 1) * GAP;
  const dim = (id: string) => focus !== null && focus !== id;

  return (
    <SectionShell index={index} heading={s.heading} sable>
      <ProductFrame title="app.amnay — Moyens humains" meta={<SampleTag />}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-3">
          <p className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Check className="size-4 text-success" aria-hidden />
            {fill(s.summary, { ok, total })}
          </p>
          {ok < total && (
            <p className="flex items-center gap-1.5 rounded-md bg-warning/10 px-2 py-1 text-xs font-bold text-warning">
              <AlertTriangle className="size-3.5" aria-hidden />
              {total - ok} · {s.missingLabel}
            </p>
          )}
        </div>

        {/* desktop: two columns joined by lines */}
        <div ref={ref} className="hidden p-6 md:block lg:p-8">
          <div className="mb-4 grid grid-cols-[minmax(0,1fr)_96px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_160px_minmax(0,1fr)]">
            <p className="section-label text-muted-foreground">{s.requiredLabel}</p>
            <span />
            <p className="section-label text-muted-foreground">{s.teamLabel}</p>
          </div>
          <div
            className="grid grid-cols-[minmax(0,1fr)_96px_minmax(0,1fr)] gap-y-3 lg:grid-cols-[minmax(0,1fr)_160px_minmax(0,1fr)]"
            style={{ gridTemplateRows: `repeat(${slots.length}, ${ROW}px)` }}
            onPointerLeave={() => setFocus(null)}
          >
            {spans.map((sp) => (
              <button
                key={sp.req.id}
                type="button"
                onPointerEnter={() => setFocus(sp.req.id)}
                onFocus={() => setFocus(sp.req.id)}
                onBlur={() => setFocus(null)}
                onClick={() => setFocus(focus === sp.req.id ? null : sp.req.id)}
                className={cn(
                  "col-start-1 flex items-center justify-between gap-3 rounded-lg border bg-card px-4 text-start transition-opacity duration-300",
                  sp.covered < sp.req.count ? "border-warning/50" : "border-border",
                  dim(sp.req.id) && "opacity-40",
                )}
                style={{ gridRow: `${sp.start + 1} / span ${sp.size}` }}
              >
                <span className="min-w-0">
                  <span className="block font-bold text-foreground">
                    {sp.req.role}
                    {sp.req.count > 1 && (
                      <span className="ms-2 text-sm text-muted-foreground">×{sp.req.count}</span>
                    )}
                  </span>
                  {sp.covered < sp.req.count && (
                    <span className="mt-1 flex items-center gap-1 text-xs font-bold text-warning">
                      <AlertTriangle className="size-3" aria-hidden />
                      {s.missingLabel}
                    </span>
                  )}
                </span>
                <PageChip>CPS p. {sp.req.page}</PageChip>
              </button>
            ))}

            <svg
              aria-hidden
              className="col-start-2 h-full w-full overflow-visible"
              style={{ gridRow: `1 / span ${slots.length}` }}
              viewBox={`0 0 100 ${height}`}
              preserveAspectRatio="none"
            >
              {/* lines are drawn left to right by a growing clip (pathLength would
                  break with the non-scaling stroke, whose dashes are in screen space) */}
              <defs>
                <clipPath id={clipId}>
                  <motion.rect
                    x={0}
                    y={-10}
                    height={height + 20}
                    initial={{ width: reduce ? 100 : 0 }}
                    animate={{ width: drawn ? 100 : 0 }}
                    transition={{ duration: 1.1, ease, delay: 0.15 }}
                  />
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>
                {spans.flatMap((sp) =>
                  Array.from({ length: sp.size }, (_, k) => {
                    const slot = slots[sp.start + k]!;
                    const y1 = (center(sp.start) + center(sp.start + sp.size - 1)) / 2;
                    const y2 = center(sp.start + k);
                    const missing = !slot.cv;
                    return (
                      <path
                        key={`${sp.req.id}-${k}`}
                        d={`M0 ${y1} C 50 ${y1}, 50 ${y2}, 100 ${y2}`}
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                        strokeWidth={2}
                        strokeDasharray={missing ? "5 5" : undefined}
                        className={cn(
                          "transition-opacity duration-300",
                          missing ? "stroke-warning" : "stroke-primary",
                          dim(sp.req.id) && "opacity-20",
                        )}
                      />
                    );
                  }),
                )}
              </g>
            </svg>

            {slots.map((slot, k) => (
              <div
                key={k}
                className={cn(
                  "col-start-3 transition-opacity duration-300",
                  dim(slot.req) && "opacity-40",
                )}
                style={{ gridRow: k + 1 }}
              >
                <SlotCard slot={slot} missingLabel={s.missingLabel} />
              </div>
            ))}
          </div>
        </div>

        {/* phones: each required profile with its CVs underneath */}
        <ul className="space-y-4 p-4 md:hidden">
          {spans.map((sp) => (
            <li key={sp.req.id} className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold text-foreground">
                  {sp.req.role}
                  {sp.req.count > 1 && (
                    <span className="ms-2 text-sm text-muted-foreground">×{sp.req.count}</span>
                  )}
                </p>
                <PageChip>CPS p. {sp.req.page}</PageChip>
              </div>
              <div className="mt-3 space-y-2">
                {slots.slice(sp.start, sp.start + sp.size).map((slot, k) => (
                  <SlotCard key={k} slot={slot} missingLabel={s.missingLabel} compact />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </ProductFrame>
    </SectionShell>
  );
}

function SlotCard({
  slot,
  missingLabel,
  compact,
}: {
  slot: Slot;
  missingLabel: string;
  compact?: boolean;
}) {
  if (!slot.cv) {
    return (
      <div
        className={cn(
          "flex h-full items-center gap-3 rounded-lg border border-dashed border-warning/60 bg-warning/[0.06] px-4 text-warning",
          compact && "py-2.5",
        )}
      >
        <AlertTriangle className="size-4 shrink-0" aria-hidden />
        <span className="text-sm font-bold">
          {missingLabel} · CPS p. {slot.page}
        </span>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex h-full items-center gap-3 rounded-lg border border-border bg-card px-4",
        compact && "py-2.5",
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
        <UserRound className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">CV · {slot.cv.cv}</span>
        <span className="block truncate text-xs text-muted-foreground">{slot.cv.detail}</span>
      </span>
      <Check className="size-4 shrink-0 text-success" aria-label="Correspond" />
    </div>
  );
}
