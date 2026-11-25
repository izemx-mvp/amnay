import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, Check, Quote, ScanLine, Sparkles } from "lucide-react";
import { useLoop, useTicker } from "@/components/fx/hooks";
import { Spotlight } from "@/components/fx/Spotlight";
import { TypeWriter } from "@/components/fx/TypeWriter";
import { SectionHeader, type SectionHeading } from "@/components/shared/SectionHeader";
import { proofs } from "@/content/product";
import { cn } from "@/lib/utils";

const { citation, scans, eligibility, editor, price } = proofs;

/** Bento of five proofs, each tile with its own live visual. */
export function ProofsBento({ heading }: { heading: SectionHeading }) {
  const ref = useRef<HTMLDivElement>(null);
  const run = useLoop(ref);

  return (
    <section className="relative py-28 lg:py-36">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...heading} />

        <div
          ref={ref}
          data-run={run}
          className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[minmax(250px,auto)_minmax(250px,auto)_auto]"
        >
          <Tile className="md:col-span-2 lg:row-span-2" title={citation.title} body={citation.body}>
            <CitationVisual run={run} />
          </Tile>
          <Tile className="md:col-span-2" title={scans.title} body={scans.body}>
            <ScanVisual />
          </Tile>
          <Tile title={eligibility.title} body={eligibility.body}>
            <ChecklistVisual run={run} />
          </Tile>
          <Tile title={price.title} body={price.body}>
            <PriceVisual run={run} />
          </Tile>
          <Tile
            className="md:col-span-2 lg:col-span-4"
            title={editor.title}
            body={editor.body}
            wide
          >
            <EditorVisual run={run} />
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Tile({
  children,
  title,
  body,
  className,
  wide,
}: {
  children: ReactNode;
  title: string;
  body: string;
  className?: string;
  wide?: boolean;
}) {
  return (
    <Spotlight
      className={cn(
        "border-light flex rounded-xl bg-card",
        wide ? "flex-col lg:flex-row-reverse lg:items-center" : "flex-col",
        className,
      )}
    >
      <div className={cn("relative z-10 flex-1 p-5", wide && "lg:w-3/5 lg:flex-none")}>
        {children}
      </div>
      <div className={cn("relative z-10 p-6 pt-2", wide && "lg:flex-1 lg:p-10")}>
        <h3 className="h3-card text-foreground">{title}</h3>
        <p className="mt-2 text-muted-foreground">{body}</p>
      </div>
    </Spotlight>
  );
}

/* PDF page with a pulsing citation highlight. */
function CitationVisual({ run }: { run: boolean }) {
  const sample = citation;
  return (
    <div className="relative flex h-full min-h-[300px] items-center justify-center">
      <div className="relative w-[78%] max-w-sm rotate-[-2deg] rounded-md border border-border bg-card p-6 shadow-elevated">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{sample.file}</span>
          <span>{sample.page}</span>
        </div>
        <div className="mt-4 space-y-2">
          {[92, 100, 84, 96, 70, 100, 88, 60, 94, 78].map((w, i) => (
            <div key={i} className="relative h-1.5" style={{ width: `${w}%` }}>
              <span className="absolute inset-0 rounded-full bg-foreground/15" />
              {(i === 4 || i === 5) && (
                <span className="animate-pulse-hl absolute -inset-1 rounded-sm bg-primary/35" />
              )}
            </div>
          ))}
        </div>
      </div>
      {/* answer bubble pointing at the source */}
      <motion.div
        className="absolute right-2 bottom-4 max-w-[70%] rounded-xl border border-border bg-card p-3.5 shadow-elevated sm:right-6"
        animate={run ? { y: [0, -6, 0] } : {}}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="flex items-start gap-1.5 text-xs text-foreground">
          <Quote className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden />
          {sample.quote}
        </p>
        <p className="mt-2 inline-flex rounded-md bg-secondary px-1.5 py-0.5 text-xs text-foreground">
          {sample.file} · {sample.page}
        </p>
      </motion.div>
    </div>
  );
}

/* Arabic scan being OCR'd: scan line + extracted French. */
function ScanVisual() {
  const sample = scans;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="relative overflow-hidden rounded-lg border border-border bg-secondary p-4 text-foreground">
        <p className="text-xs text-muted-foreground">{sample.file}</p>
        <p dir="rtl" lang="ar" className="mt-3 text-[15px] leading-loose font-bold blur-[0.3px]">
          {proofs.scanArabic}
        </p>
        <div className="mt-2 space-y-1.5" dir="rtl">
          {[90, 70, 84].map((w, i) => (
            <span
              key={i}
              className="block h-1 rounded-full bg-current/25"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
        <span
          aria-hidden
          className="animate-scan absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-primary/30 to-transparent"
          style={{ ["--scan-distance" as string]: "150px" }}
        >
          <span className="absolute inset-x-0 top-1/2 h-px bg-primary" />
        </span>
      </div>
      <div className="rounded-lg bg-secondary p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <ScanLine className="size-3 text-primary" aria-hidden />
          OCR · {sample.lang} · {sample.pages}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-foreground">{proofs.scanFrench}</p>
      </div>
    </div>
  );
}

/* Eligibility checklist ticking items one by one. */
function ChecklistVisual({ run }: { run: boolean }) {
  const reduce = useReducedMotion();
  const total = proofs.checklist.length;
  const [n, setN] = useState(reduce ? total : 0);
  useTicker(run, 650, () => setN((v) => (v >= total + 3 ? 0 : v + 1)));
  const done = reduce ? total : Math.min(n, total);

  return (
    <ul className="space-y-2">
      {proofs.checklist.map((item, i) => {
        const checked = i < done;
        return (
          <li key={item.label} className="flex items-center gap-2.5 text-[13px]">
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-md border transition-all duration-300",
                checked
                  ? item.ok
                    ? "scale-100 border-success/50 bg-success/15 text-success"
                    : "border-warning/50 bg-warning/15 text-warning"
                  : "scale-90 border-border text-transparent",
              )}
            >
              {item.ok ? <Check className="size-3" /> : <AlertTriangle className="size-3" />}
            </span>
            <span className={checked ? "text-foreground" : "text-muted-foreground"}>
              {item.label}
            </span>
            {!item.ok && checked && (
              <span className="ms-auto text-xs text-warning">
                {proofs.checklistTodo}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* Price tag flipping between price and trial terms. */
function PriceVisual({ run }: { run: boolean }) {
  const [back, setBack] = useState(false);
  useTicker(run, 3200, () => setBack((b) => !b));
  return (
    <div
      className="flex h-full min-h-[150px] items-center justify-center"
      style={{ perspective: 800 }}
    >
      <motion.div
        className="relative h-28 w-full max-w-[220px] cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: back ? 180 : 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        onHoverStart={() => setBack((b) => !b)}
        aria-hidden
      >
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-primary text-primary-foreground"
          style={{ backfaceVisibility: "hidden" }}
        >
          <span className="text-xs tracking-widest uppercase">
            {proofs.priceFrom}
          </span>
          <span className="text-3xl font-bold">
            {proofs.priceValue}
          </span>
          <span className="text-xs">{proofs.priceUnit}</span>
        </div>
        <div
          className="absolute inset-0 flex items-center justify-center rounded-xl border border-border bg-secondary px-4 text-center text-sm font-bold text-foreground"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          {proofs.priceBack}
        </div>
      </motion.div>
    </div>
  );
}

/* Editor writing a new paragraph in the style of past mémoires. */
function EditorVisual({ run }: { run: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-lg border border-border p-4">
        <p className="text-xs text-muted-foreground uppercase">
          {proofs.editorSource}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground italic">
          « {proofs.editorSourceText} »
        </p>
      </div>
      <div className="rounded-lg bg-secondary p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-foreground uppercase">
          <Sparkles className="size-3 text-primary" aria-hidden />
          {proofs.editorAgent}
        </p>
        <p className="mt-2 min-h-[4.5em] text-sm leading-relaxed text-foreground">
          <TypeWriter text={proofs.editorText} active={run} speed={30} loopAfter={2600} />
        </p>
      </div>
    </div>
  );
}
