import { Suspense, useRef, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import { SectionHeader } from "@/components/shared/SectionHeader";
import type { SectionCopy } from "@/content/segments";
import { cn } from "@/lib/utils";

/** Section frame shared by the signature sections: header, lead, then the visual. */
export function SectionShell({
  index,
  heading,
  sable,
  children,
}: {
  index: string;
  heading: SectionCopy;
  /** Tinted background, to alternate with the white sections. */
  sable?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={cn("relative overflow-hidden py-24 lg:py-32", sable && "section-sable")}>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader
          index={index}
          label={heading.label}
          title={heading.title}
          highlight={heading.highlight}
        >
          {heading.lead && <p className="mt-6 max-w-2xl text-muted-foreground">{heading.lead}</p>}
        </SectionHeader>
        <div className="mt-12 lg:mt-16">{children}</div>
      </div>
    </section>
  );
}

/**
 * Mounts its children only once they come near the viewport, so heavy
 * visuals (charts) are neither rendered on the server nor downloaded early.
 * The reserved height avoids a layout jump when they appear.
 */
export function LazyMount({
  children,
  minHeight,
  className,
}: {
  children: ReactNode;
  minHeight: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "300px 0px" });
  return (
    <div ref={ref} className={className} style={{ minHeight }}>
      {inView && <Suspense fallback={null}>{children}</Suspense>}
    </div>
  );
}

/** Two-to-five-way switch with a sliding pill (same look as the comparator's mode switch). */
export function Segmented<T extends string>({
  id,
  label,
  options,
  value,
  onChange,
  className,
}: {
  /** Unique per page: names the sliding pill. */
  id: string;
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex max-w-full overflow-x-auto rounded-lg border border-border bg-card p-1 [scrollbar-width:none]",
        className,
      )}
      role="group"
      aria-label={label}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "type-label relative min-h-11 shrink-0 rounded-md px-4 py-2 whitespace-nowrap transition-colors",
            value === o.value
              ? "text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {value === o.value && (
            <motion.span
              layoutId={`seg-${id}`}
              className="absolute inset-0 rounded-md bg-primary"
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
            />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/** Page reference chip ("CPS p. 14"), the proof that a fact comes from the document. */
export function PageChip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md bg-secondary px-1.5 py-0.5 text-xs whitespace-nowrap text-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
