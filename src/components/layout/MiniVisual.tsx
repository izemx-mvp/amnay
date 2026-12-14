import type { MenuVisual } from "@/content/navigation";
import { cn } from "@/lib/utils";

const bar = "block rounded-full bg-foreground/15";

/** Tiny product-like drawings for the mega-menu entries (pure CSS, decorative). */
export function MiniVisual({ visual, className }: { visual: MenuVisual; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-card p-2 transition-colors group-hover:border-primary/50",
        className,
      )}
    >
      {renderVisual(visual)}
    </span>
  );
}

function renderVisual(visual: MenuVisual) {
  switch (visual) {
    case "features":
      return (
        <span className="flex w-full flex-col gap-1.5">
          {[92, 81, 64].map((s, i) => (
            <span key={s} className="flex items-center gap-1">
              <span
                className={cn(
                  "h-2.5 w-4 rounded-[3px]",
                  i === 0 ? "bg-success/60" : i === 1 ? "bg-primary/60" : "bg-warning/60",
                )}
              />
              <span className={cn(bar, "h-1")} style={{ width: `${70 - i * 12}%` }} />
            </span>
          ))}
        </span>
      );
    case "agents":
      return (
        <span className="relative w-full">
          <span className="absolute top-1/2 right-1 left-1 h-px bg-primary/40" />
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={cn(
                "absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full ring-2 ring-card",
                i === 2 ? "bg-primary" : "bg-primary/50",
              )}
              style={{ left: `${4 + i * 21}%` }}
            />
          ))}
        </span>
      );
    case "server":
    case "groups":
      return (
        <span className="flex w-full flex-col justify-center gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="flex h-2.5 items-center gap-1 rounded-sm bg-foreground/[0.08] px-1"
            >
              <span
                className={cn("size-1 rounded-full", i === 0 ? "bg-success" : "bg-primary/60")}
              />
              <span className={cn(bar, "h-0.5 flex-1")} />
            </span>
          ))}
        </span>
      );
    case "studies":
      return (
        <span className="relative w-full">
          <svg viewBox="0 0 64 40" className="size-full">
            <path
              d="M2 32 C 12 18, 20 26, 30 14 S 50 8, 62 4"
              fill="none"
              className="stroke-primary"
              strokeWidth="1.5"
            />
            <path
              d="M2 38 C 14 28, 24 34, 34 24 S 52 18, 62 14"
              fill="none"
              className="stroke-primary/40"
              strokeWidth="1"
            />
            <circle cx="30" cy="14" r="2.5" className="fill-success" />
          </svg>
        </span>
      );
    case "services":
      return (
        <span className="grid w-full grid-cols-3 gap-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "rounded-[3px]",
                i === 1 || i === 3 ? "bg-primary/50" : "bg-foreground/10",
              )}
            />
          ))}
        </span>
      );
    case "suppliers":
      // a price schedule: item lines, one priced cell highlighted
      return (
        <span className="flex w-full flex-col gap-1">
          <span className="h-1.5 w-full rounded-sm bg-foreground/[0.08]" />
          {[0, 1, 2].map((i) => (
            <span key={i} className="flex items-center gap-1">
              <span className={cn(bar, "h-1 flex-1")} />
              <span
                className={cn(
                  "h-2 w-4 rounded-[2px] border",
                  i === 1 ? "border-primary/60 bg-primary/40" : "border-border bg-foreground/[0.06]",
                )}
              />
            </span>
          ))}
        </span>
      );
    case "works":
      // a building going up beside a crane
      return (
        <span className="relative w-full">
          <svg viewBox="0 0 64 40" className="size-full">
            <path d="M2 38 H62" className="stroke-foreground/20" strokeWidth="1" />
            <rect x="8" y="22" width="22" height="16" rx="1" className="fill-foreground/10" />
            <rect x="8" y="14" width="14" height="8" rx="1" className="fill-primary/40" />
            <path
              d="M46 38 V6 M38 6 H60 M56 6 V16"
              fill="none"
              className="stroke-primary"
              strokeWidth="1.5"
            />
            <rect x="53" y="16" width="6" height="4" rx="0.5" className="fill-success" />
          </svg>
        </span>
      );
    case "blog":
      return (
        <span className="flex w-full flex-col gap-1">
          <span className="h-3 w-full rounded-sm bg-primary/30" />
          <span className={cn(bar, "h-1 w-11/12")} />
          <span className={cn(bar, "h-1 w-3/4")} />
          <span className={cn(bar, "h-1 w-5/6")} />
        </span>
      );
    case "webinar":
      return (
        <span className="relative flex w-full items-center justify-center rounded-md bg-foreground/[0.06]">
          <span className="ms-0.5 size-0 border-y-[6px] border-s-[9px] border-y-transparent border-s-primary" />
          <span className="absolute top-1 right-1 flex items-center gap-0.5 rounded-sm bg-destructive px-1 text-[6px] font-bold text-destructive-foreground">
            LIVE
          </span>
        </span>
      );
    case "faq":
      return (
        <span className="flex w-full flex-col gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="flex items-center justify-between gap-1 border-b border-border/70 pb-1"
            >
              <span className={cn(bar, "h-1")} style={{ width: `${60 - i * 10}%` }} />
              <span className="text-[7px] leading-none text-primary">+</span>
            </span>
          ))}
        </span>
      );
  }
}
