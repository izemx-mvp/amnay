import { ArrowUpRight } from "lucide-react";
import { AppLink } from "@/components/shared/AppLink";
import { ScoreBadge } from "@/components/shared/ScoreBadge";
import { SectionHeader, type SectionHeading } from "@/components/shared/SectionHeader";
import { Spotlight } from "@/components/fx/Spotlight";
import type { Segment } from "@/content/segments";
import { cn } from "@/lib/utils";

/** Home: one split panel, a half per segment, each with its own live tender list. */
export function SegmentTiles({
  heading,
  segments,
  linkLabel,
}: {
  heading: SectionHeading;
  segments: Segment[];
  linkLabel: string;
}) {
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...heading} />
        <div className="mt-14 grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-2">
          {segments.map((seg, i) => (
            <Spotlight
              key={seg.slug}
              className={cn(i > 0 && "border-t border-border md:border-t-0 md:border-s")}
            >
              <AppLink
                href={`/${seg.slug}`}
                className="group relative z-10 flex h-full flex-col p-7 sm:p-10"
              >
                <div className="relative flex items-start justify-between gap-4">
                  <h3 className="h2-display text-foreground">
                    {seg.name}
                  </h3>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowUpRight className="size-5" aria-hidden />
                  </span>
                </div>
                <p className="relative mt-3 max-w-md text-muted-foreground">{seg.tagline}</p>

                <ul className="relative mt-8 flex-1 space-y-2">
                  {seg.hero.rows.slice(0, 3).map((row, r) => (
                    <li
                      key={row.ref}
                      className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5 transition-transform duration-300 group-hover:translate-x-1"
                      style={{ transitionDelay: `${r * 40}ms` }}
                    >
                      <ScoreBadge score={row.score} />
                      <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                        {row.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        J-{row.deadlineDays}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="type-meta relative mt-8 tracking-[0.08em] text-muted-foreground uppercase">
                  {seg.trades.slice(0, 6).join(" · ")}
                </p>
                <span className="type-label relative mt-6 tracking-[0.06em] text-primary uppercase">
                  {linkLabel} →
                </span>
              </AppLink>
            </Spotlight>
          ))}
        </div>
      </div>
    </section>
  );
}
