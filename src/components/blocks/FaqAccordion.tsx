import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import * as Accordion from "@radix-ui/react-accordion";
import { Search } from "lucide-react";
import { DemoCta } from "@/components/fx/Cta";
import { EmptyState } from "@/components/shared/Mascot";
import { MoreLink } from "@/components/shared/MoreLink";
import { SectionHeader, type SectionHeading } from "@/components/shared/SectionHeader";
import { cta } from "@/content/common";
import type { FaqCategory, FaqItem } from "@/content/faq";
import { cn } from "@/lib/utils";

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

type FaqAccordionProps = {
  heading: SectionHeading;
  items: FaqItem[];
  /** Line under the heading. */
  lead?: string;
  link?: { label: string; href: string };
  /** Show the demo button in the sticky aside. */
  demo?: boolean;
};

/** Sticky heading on the left, big-type accordion on the right. */
export function FaqAccordion({ heading, items, lead, link, demo = true }: FaqAccordionProps) {
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeader {...heading} />
            {lead && <p className="mt-6 max-w-sm text-muted-foreground">{lead}</p>}
            <div className="mt-8 flex flex-col items-start gap-6">
              {demo && <DemoCta surface="faq">{cta.demo}</DemoCta>}
              {link && <MoreLink href={link.href} label={link.label} />}
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <FaqList items={items} />
        </div>
      </div>
    </section>
  );
}

/** Wraps each match of `q` (accent- and case-insensitive) in a <mark>. */
function highlight(text: string, q: string | undefined): ReactNode {
  const needle = q ? normalize(q.trim()) : "";
  if (needle.length < 2) return text;
  const hay = normalize(text);
  const out: ReactNode[] = [];
  let from = 0;
  let at = hay.indexOf(needle);
  while (at !== -1) {
    if (at > from) out.push(text.slice(from, at));
    out.push(
      <mark key={at} className="rounded-sm bg-primary/15 px-0.5 text-inherit">
        {text.slice(at, at + needle.length)}
      </mark>,
    );
    from = at + needle.length;
    at = hay.indexOf(needle, from);
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

export function FaqList({
  items,
  numbered = true,
  tag,
  query,
  open,
  onOpenChange,
}: {
  items: FaqItem[];
  numbered?: boolean;
  /** Small label shown next to flagged items. */
  tag?: { ids: readonly string[]; label: string };
  /** Search terms to highlight. */
  query?: string;
  /** Controlled open item (optional). */
  open?: string;
  onOpenChange?: (id: string) => void;
}) {
  const control = open !== undefined && onOpenChange ? { value: open, onValueChange: onOpenChange } : {};
  return (
    <Accordion.Root type="single" collapsible className="border-t border-border" {...control}>
      {items.map((item, i) => (
        <Accordion.Item key={item.id} value={item.id} data-faq-id={item.id} className="scroll-mt-28 border-b border-border">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center gap-5 py-6 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-6 sm:py-7">
              {numbered && (
                <span className="text-xs text-accent-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
              )}
              <span className="flex-1">
                <span className="block h3-card text-foreground transition-colors group-hover:text-primary">
                  {highlight(item.q, query)}
                </span>
                {tag?.ids.includes(item.id) && (
                  <span className="mt-2 inline-flex rounded-full bg-secondary px-2 py-0.5 text-xs tracking-wider text-foreground uppercase">
                    {tag.label}
                  </span>
                )}
              </span>
              {/* plus → minus: the vertical bar rotates flat */}
              <span
                aria-hidden
                className="relative flex size-11 shrink-0 items-center justify-center rounded-full border border-border transition-colors group-hover:border-primary/50 group-data-[state=open]:border-primary/60 group-data-[state=open]:bg-primary/10"
              >
                <span className="absolute h-px w-3.5 bg-foreground" />
                <span className="absolute h-3.5 w-px bg-foreground transition-transform duration-300 ease-out group-data-[state=open]:rotate-90" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="data-[state=open]:animate-fade-up overflow-hidden">
            <p
              className={cn(
                "max-w-2xl pb-8 text-base leading-relaxed text-muted-foreground sm:text-lg",
                numbered && "ps-10",
              )}
            >
              {highlight(item.a, query)}
            </p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

/* ─────────────────────────── /faq explorer ─────────────────────────── */

type FaqExplorerProps = {
  categories: FaqCategory[];
  labels: {
    searchLabel: string;
    searchPlaceholder: string;
    allLabel: string;
    empty: string;
    objectionTag: string;
    resultsOne: string;
    resultsMany: string;
  };
  objectionIds: readonly string[];
};


/**
 * Category rail (sliding pill, counts) + live search across every question and
 * answer, with matches highlighted. "/" focuses the search. `openId` lets the
 * hero's question cloud open a given answer.
 */
export function FaqExplorer({
  categories,
  labels,
  objectionIds,
  openId,
}: FaqExplorerProps & { openId?: { id: string; n: number } | null }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [open, setOpen] = useState("");
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  // "/" anywhere focuses the search (unless typing in a field)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== "/" || t?.closest("input, textarea, [contenteditable=true]")) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // a question picked in the hero: show all, clear search, open it, scroll to it
  useEffect(() => {
    if (!openId) return;
    setCat("all");
    setQuery("");
    setOpen(openId.id);
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-faq-id="${openId.id}"]`);
      el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }, 80);
    return () => window.clearTimeout(t);
  }, [openId, reduce]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return categories
      .filter((c) => cat === "all" || c.id === cat)
      .map((c) => ({
        ...c,
        items: q ? c.items.filter((i) => normalize(`${i.q} ${i.a}`).includes(q)) : c.items,
      }))
      .filter((c) => c.items.length > 0);
  }, [categories, cat, query]);

  const count = (id: string) => {
    const q = normalize(query.trim());
    const pool = id === "all" ? categories.flatMap((c) => c.items) : (categories.find((c) => c.id === id)?.items ?? []);
    return q ? pool.filter((i) => normalize(`${i.q} ${i.a}`).includes(q)).length : pool.length;
  };
  const total = filtered.reduce((n, c) => n + c.items.length, 0);

  const tabs = [
    { id: "all", label: labels.allLabel },
    ...categories.map((c) => ({ id: c.id, label: c.label })),
  ];

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-4 pb-24 sm:px-6 lg:grid-cols-12">
      <aside className="min-w-0 lg:col-span-3">
        <div className="lg:sticky lg:top-28">
          <label htmlFor={inputId} className="sr-only">
            {labels.searchLabel}
          </label>
          <div className="group relative">
            <Search
              className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
              aria-hidden
            />
            <input
              ref={input}
              id={inputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="h-12 w-full rounded-xl border border-input bg-card ps-11 pe-10 text-base text-foreground shadow-sm transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-primary focus:shadow-[0_0_0_4px_rgba(44,86, 151,0.12)]"
            />
            <kbd
              aria-hidden
              className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-secondary px-1.5 text-xs text-muted-foreground group-focus-within:opacity-0 lg:block"
            >
              /
            </kbd>
          </div>
          <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
            <motion.span
              key={total}
              className="inline-block font-bold text-foreground"
              initial={reduce ? false : { y: -6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              {total}
            </motion.span>{" "}
            {total > 1 ? labels.resultsMany : labels.resultsOne}
          </p>
          <div
            role="group"
            aria-label={labels.allLabel}
            className="mt-5 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:overflow-visible"
          >
            {tabs.map((t) => {
              const on = cat === t.id;
              const n = count(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCat(t.id)}
                  className={cn(
                    "relative flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-4 py-2 text-start text-sm whitespace-nowrap transition-colors",
                    on ? "font-bold text-foreground" : "text-muted-foreground hover:text-foreground",
                    n === 0 && !on && "opacity-50",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="faq-cat"
                      className="absolute inset-0 -z-0 rounded-lg bg-secondary lg:shadow-[inset_3px_0_0_var(--primary)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{t.label}</span>
                  <span
                    className={cn(
                      "relative ms-auto rounded-full px-2 text-xs tabular-nums",
                      on ? "bg-primary text-primary-foreground" : "bg-foreground/[0.06]",
                    )}
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <div className="min-w-0 lg:col-span-9" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EmptyState pose="confused" text={labels.empty} className="border-t border-border py-10" />
            </motion.div>
          ) : (
            filtered.map((c) => (
              <motion.section
                key={c.id}
                id={c.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="mb-14 scroll-mt-28 last:mb-0"
              >
                <h2 className="section-label mb-4 flex items-center gap-3">
                  {c.label}
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">{c.items.length}</span>
                </h2>
                <FaqList
                  items={c.items}
                  numbered={false}
                  tag={{ ids: objectionIds, label: labels.objectionTag }}
                  query={query}
                  open={open}
                  onOpenChange={setOpen}
                />
              </motion.section>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
