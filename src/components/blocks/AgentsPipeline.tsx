import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLoop, useTicker } from "@/components/fx/hooks";
import { MoreLink } from "@/components/shared/MoreLink";
import { SectionHeader, type SectionHeading } from "@/components/shared/SectionHeader";
import { AgentPortrait } from "@/components/shared/AgentPortrait";
import { AgentRing } from "./AgentRing";
import { agentKey } from "@/config/images";
import { agents, type Agent } from "@/content/product";
import { cn } from "@/lib/utils";

const byName = new Map<string, Agent>(agents.list.map((a) => [a.name, a]));
/** Sequential pipeline (01–05), then the agents running in parallel (06–07, tagged "en continu"). */
const pipeline = agents.pipeline.map((name) => byName.get(name)).filter((a) => a !== undefined);
const parallel = agents.list.filter(
  (a) => !(agents.pipeline as readonly string[]).includes(a.name),
);
const ordered = [...pipeline, ...parallel];
const stepLabel = (i: number) => String(i + 1).padStart(2, "0");
const isParallel = (i: number) => i >= pipeline.length;

type AgentsPipelineProps = {
  heading: SectionHeading;
  /** "compact": orbital only. "full": orbital + every agent with its role and output. */
  variant?: "compact" | "full";
  link?: { label: string; href: string };
  id?: string;
};

/** The 7 agents: orbital pipeline (desktop), vertical pipeline (mobile). */
export function AgentsPipeline({ heading, variant = "compact", link, id }: AgentsPipelineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);

  useTicker(run && !touched, 3400, () => setActive((i) => (i + 1) % agents.list.length));

  const select = (name: string) => {
    const i = agents.list.findIndex((a) => a.name === name);
    if (i >= 0) {
      setActive(i);
      setTouched(true);
    }
  };
  const current = agents.list[active] ?? agents.list[0];
  const currentKey = agentKey(current?.name ?? "") ?? "eclaireur";

  return (
    <section id={id} className="theme-dark relative scroll-mt-12 overflow-hidden py-24 lg:py-32">
      <div ref={ref} data-run={run} className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader {...heading}>
            <p className="mt-6 max-w-xl text-muted-foreground">{agents.note}</p>
          </SectionHeader>
          {link && <MoreLink href={link.href} label={link.label} className="shrink-0" />}
        </div>

        <div className="mt-12 hidden items-center gap-10 lg:grid lg:grid-cols-12">
          <div className="lg:col-span-7">
            <AgentRing
              agents={agents.list}
              active={active}
              onSelect={(i) => {
                setActive(i);
                setTouched(true);
              }}
            />
            <AgentPicker activeName={current?.name ?? ""} onSelect={select} />
          </div>
          <div className="lg:col-span-5">
            {current && <AgentPanel agent={current} index={active} />}
          </div>
        </div>

        <AgentPortrait
          agent={currentKey}
          className="mx-auto mt-8 w-full max-w-[300px] sm:max-w-[360px] lg:hidden"
        />
        <MobilePipeline activeName={current?.name ?? ""} onSelect={select} />

        {variant === "full" && <Roster />}
      </div>
    </section>
  );
}

/** The existing agent list: real buttons (click, tap, keyboard) that drive the 3D ring. */
function AgentPicker({
  activeName,
  onSelect,
}: {
  activeName: string;
  onSelect: (n: string) => void;
}) {
  return (
    <ul aria-label="Pipeline des 7 agents" className="mt-6 flex flex-wrap justify-center gap-2">
      {ordered.map((a, i) => {
        const on = a.name === activeName;
        return (
          <li key={a.name}>
            <button
              type="button"
              aria-pressed={on}
              aria-label={`${a.name} — ${a.role}`}
              onClick={() => onSelect(a.name)}
              onFocus={() => onSelect(a.name)}
              className={cn(
                "type-label inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 transition-colors",
                on
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-border-strong",
              )}
            >
              <span className={cn("text-xs", on ? "text-primary-foreground" : "text-accent-ink")}>
                {stepLabel(i)}
              </span>
              {a.name}
              {isParallel(i) && (
                <span
                  title={agents.parallelLabel}
                  className={cn("text-sm leading-none", on ? "text-primary-foreground/80" : "text-muted-foreground")}
                >
                  ∞
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Numbered disc standing in for the old agent thumbnails. */
function AgentNumber({
  index,
  active,
  className,
}: {
  index: number;
  active: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border font-bold transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border-strong bg-card text-foreground",
        className,
      )}
    >
      {stepLabel(index)}
    </span>
  );
}

function AgentPanel({ agent, index }: { agent: Agent; index: number }) {
  const reduce = useReducedMotion();
  return (
    <div
      className="relative overflow-hidden rounded-xl border border-border bg-card p-8"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={agent.name}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="section-label">
                Agent {String(index + 1).padStart(2, "0")}/
                {String(agents.list.length).padStart(2, "0")}
              </p>
              <h3 className="mt-4 h2-display text-foreground">{agent.name}</h3>
              <p className="mt-1 text-sm text-primary">{agent.role}</p>
            </div>
          </div>
          <p className="mt-5 leading-relaxed text-muted-foreground">{agent.body}</p>
          <LogLine name={agent.name} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function LogLine({ name }: { name: string }) {
  return (
    <div className="mt-8 rounded-lg border border-border bg-background p-3 text-xs">
      <p className="type-meta tracking-wider text-muted-foreground uppercase">{agents.logLabel}</p>
      <p className="mt-1.5 text-foreground">
        <span className="text-success">›</span> {byName.get(name)?.log}
        <span className="animate-caret ms-1 inline-block h-3 w-1.5 translate-y-0.5 bg-primary" />
      </p>
    </div>
  );
}

/** Mobile: vertical pipeline with a pulse flowing down the line. */
function MobilePipeline({
  activeName,
  onSelect,
}: {
  activeName: string;
  onSelect: (n: string) => void;
}) {
  return (
    <ol className="relative mt-12 space-y-1 ps-10 lg:hidden">
      <span aria-hidden className="absolute inset-y-4 start-[15px] w-px overflow-hidden bg-border">
        <span
          className="animate-drop motion-hide absolute inset-x-0 top-0 h-full"
          style={{ ["--drop-distance" as string]: "100%" }}
        >
          <span className="absolute -start-[3px] top-0 size-[7px] rounded-full bg-primary" />
        </span>
      </span>
      {ordered.map((a, i) => {
        const open = a.name === activeName;
        const isParallel = i >= pipeline.length;
        return (
          <li key={a.name}>
            {i === pipeline.length && (
              <p className="section-label -ms-10 pt-6 pb-2 ps-10">{agents.parallelLabel}</p>
            )}
            <button
              type="button"
              onClick={() => onSelect(a.name)}
              aria-expanded={open}
              className="relative block min-h-11 w-full py-3 text-start"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute top-[31px] -start-[29px] size-[9px] rounded-full ring-4 ring-background transition-colors",
                  open ? "bg-primary" : isParallel ? "bg-muted-foreground/40" : "bg-primary/50",
                )}
              />
              <span className="flex items-center gap-3">
                <AgentNumber index={i} active={open} className="size-12 text-sm" />
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-xl font-bold text-foreground">{a.name}</span>
                  <span className="text-xs text-accent-ink">{a.role}</span>
                </span>
              </span>
              {open && (
                <span className="animate-fade-up block">
                  <span className="mt-2 block text-sm text-muted-foreground">{a.body}</span>
                  <span className="mt-3 block rounded-lg bg-background p-2.5 text-xs text-foreground ring-1 ring-border">
                    <span className="text-success">›</span> {a.log}
                  </span>
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Full roster: one row per agent — role, what it does, what it produces. */
function Roster() {
  return (
    <ol className="mt-20 border-t border-border">
      {ordered.map((a, i) => (
        <li
          key={a.name}
          className="group grid gap-3 border-b border-border py-7 transition-colors hover:bg-primary/[0.03] md:grid-cols-[112px_1.1fr_1.4fr_1.4fr] md:items-center md:gap-8 md:px-2"
        >
          <div className="flex items-center gap-4 md:contents">
            <AgentNumber
              index={i}
              active={false}
              className="size-16 text-lg transition-colors group-hover:border-primary md:size-20"
            />
            <div>
              <h3 className="h3-card text-foreground">{a.name}</h3>
              <p className="mt-1 text-xs text-accent-ink">{a.role}</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{a.body}</p>
          <p className="text-sm leading-relaxed text-foreground">
            <span className="type-meta mb-1 block tracking-[0.08em] text-muted-foreground uppercase">
              {agents.outputLabel}
            </span>
            {a.output}
          </p>
        </li>
      ))}
    </ol>
  );
}
