import { useRef } from "react";
import { ChevronDeco } from "@/components/brand/ChevronDeco";
import { DemoCta, TrialCta } from "@/components/fx/Cta";
import { RevealWords } from "@/components/fx/RevealWords";
import { useLoop } from "@/components/fx/hooks";
import { AgentPortrait } from "@/components/shared/AgentPortrait";
import type { AgentKey } from "@/config/images";
import { cta, trialMicrocopy } from "@/content/common";
import { routes } from "@/content/navigation";

type CtaBandProps = {
  /** Agent beside the headline (default: Éclaireur). */
  agent?: AgentKey;
  title: string;
  highlight?: readonly string[];
  /** Show the trial button (off on /entreprise and the Fondateurs page). */
  trial?: boolean;
  /** Secondary (or only) action; defaults to the demo. `null` hides it. */
  secondary?: { label: string; href: string } | null;
  /** Line under the title; defaults to the trial terms. */
  note?: string;
  surface: string;
};

/** Closing band (dark section): brand chevrons at the edges, the Éclaireur agent beside the headline, CTAs. */
export function CtaBand({
  title,
  highlight = [],
  trial = true,
  secondary = { label: cta.demo, href: routes.demo },
  note = trialMicrocopy,
  surface,
  agent = "eclaireur",
}: CtaBandProps) {
  const ref = useRef<HTMLElement>(null);
  const run = useLoop(ref);

  return (
    <section
      ref={ref}
      data-run={run}
      className="theme-dark relative overflow-hidden border-b border-border py-24 lg:py-32"
    >
      {/* brand chevrons, tone on tone, at the edges and away from text */}
      <ChevronDeco shape="up" className="absolute -start-24 -top-16 hidden w-[380px] md:block" />
      <ChevronDeco shape="down" className="absolute -end-24 -bottom-16 hidden w-[380px] md:block" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-4 text-center sm:px-6">
        {/* the Éclaireur, who starts your first watch (decorative) */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <AgentPortrait agent={agent} className="w-36 shrink-0 sm:w-44" />
          <RevealWords
            text={title}
            highlight={highlight}
            className="h2-display text-foreground sm:text-start"
          />
        </div>
        {note && <p className="mt-4 text-sm text-muted-foreground">{note}</p>}
        <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
          {trial && <TrialCta surface={surface}>{cta.trialLong}</TrialCta>}
          {secondary && (
            <DemoCta surface={surface} href={secondary.href}>
              {secondary.label}
            </DemoCta>
          )}
        </div>
      </div>
    </section>
  );
}
