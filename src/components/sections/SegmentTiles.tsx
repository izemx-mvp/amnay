import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { MiniVisual } from "@/components/layout/MiniVisual";
import { AppLink } from "@/components/shared/AppLink";
import { ScoreBadge } from "@/components/shared/ScoreBadge";
import { SectionHeader, type SectionHeading } from "@/components/shared/SectionHeader";
import { Spotlight } from "@/components/fx/Spotlight";
import type { HomeAudiences } from "@/content/home";
import type { Segment } from "@/content/segments";
import { cn } from "@/lib/utils";

/**
 * Home "Pour qui": one tile per segment page (2×2 on desktop, each with a short
 * tender list) and a tall Grands comptes tile beside them.
 */
export function SegmentTiles({
  heading,
  audiences,
  closing,
}: {
  heading: SectionHeading;
  audiences: HomeAudiences;
  closing: string;
}) {
  const { segments, segmentLinkLabel, enterprise } = audiences;
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...heading} />
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-[1fr_1fr_0.8fr]">
          {segments.map((seg) => (
            <SegmentTile key={seg.slug} segment={seg} linkLabel={segmentLinkLabel} />
          ))}
          <Tile
            href={enterprise.href}
            className="md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1"
          >
            <MiniVisual visual="groups" />
            <TileHead name={enterprise.name} />
            <p className="relative mt-3 flex-1 text-muted-foreground">{enterprise.line}</p>
            <LinkLabel>{enterprise.linkLabel}</LinkLabel>
          </Tile>
        </div>
        <p className="mt-10 max-w-3xl text-muted-foreground">{closing}</p>
      </div>
    </section>
  );
}

function Tile({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Spotlight className={cn("rounded-xl border border-border bg-card", className)} size={420}>
      <AppLink href={href} className="group relative z-10 flex h-full flex-col p-6 sm:p-8">
        {children}
      </AppLink>
    </Spotlight>
  );
}

function TileHead({ name }: { name: string }) {
  return (
    <div className="relative mt-5 flex items-start justify-between gap-4 first:mt-0">
      <h3 className="h3-card text-foreground">{name}</h3>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
        <ArrowUpRight className="size-5" aria-hidden />
      </span>
    </div>
  );
}

function LinkLabel({ children }: { children: ReactNode }) {
  return (
    <span className="type-label relative mt-6 tracking-[0.06em] text-primary uppercase">
      {children} →
    </span>
  );
}

function SegmentTile({ segment: seg, linkLabel }: { segment: Segment; linkLabel: string }) {
  return (
    <Tile href={`/${seg.slug}`}>
      <TileHead name={seg.name} />
      <p className="relative mt-2 text-sm text-muted-foreground">{seg.tagline}</p>

      <ul className="relative mt-6 flex-1 space-y-2">
        {seg.hero.rows.slice(0, 2).map((row, r) => (
          <li
            key={row.ref}
            className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5 transition-transform duration-300 group-hover:translate-x-1"
            style={{ transitionDelay: `${r * 40}ms` }}
          >
            <ScoreBadge score={row.score} />
            <span className="min-w-0 flex-1 truncate text-sm text-foreground">{row.title}</span>
            <span className="text-xs text-muted-foreground">J-{row.deadlineDays}</span>
          </li>
        ))}
      </ul>

      <LinkLabel>{linkLabel}</LinkLabel>
    </Tile>
  );
}
