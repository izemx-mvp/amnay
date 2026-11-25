import type { ReactNode } from "react";
import { RevealWords } from "@/components/fx/RevealWords";
import { ChevronDeco } from "@/components/brand/ChevronDeco";
import { cn } from "@/lib/utils";

type PageHeroProps = {
  label: string;
  title: string;
  highlight?: readonly string[];
  lead?: string;
  /** Buttons, chips… under the lead. */
  children?: ReactNode;
  /** Right-hand visual; without it the hero is a single wide column. */
  aside?: ReactNode;
  className?: string;
};

/** Inner-page hero: label, word-reveal H1, lead, optional visual. Brand chevron at the edge. */
export function PageHero({
  label,
  title,
  highlight,
  lead,
  children,
  aside,
  className,
}: PageHeroProps) {
  return (
    <section className={cn("relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28", className)}>
      {!aside && (
        <ChevronDeco shape="up" className="absolute -end-24 top-28 hidden w-[420px] lg:block" />
      )}
      <div
        className={cn(
          "relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 sm:px-6",
          aside && "lg:grid-cols-12 lg:gap-10",
        )}
      >
        <div className={cn(aside ? "lg:col-span-6" : "max-w-4xl")}>
          <p className="section-label inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />
            {label}
          </p>
          <RevealWords
            as="h1"
            immediate
            delay={0.05}
            text={title}
            highlight={highlight ?? []}
            className="h1-display mt-6 text-foreground"
          />
          {lead && (
            <p className="mt-6 max-w-2xl text-muted-foreground">{lead}</p>
          )}
          {children}
        </div>
        {aside && <div className="lg:col-span-6">{aside}</div>}
      </div>
    </section>
  );
}
