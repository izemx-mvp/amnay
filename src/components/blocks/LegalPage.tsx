import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { GuideStop } from "@/components/layout/GuideBot";
import { ReadingProgress } from "@/components/sections/blog/BlogFx";
import { AppLink } from "@/components/shared/AppLink";
import { contacts } from "@/config/site";
import {
  legalCopy as copy,
  legalPages,
  type LegalPage as LegalPageData,
} from "@/content/legal";
import { scrollToElement } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const ALL = Object.values(legalPages);

/**
 * Long-form legal layout: switcher between the legal pages, validation banner,
 * table of contents that follows the reading (scrollspy + sliding marker),
 * reading progress bar, sections that fade in. Sober on purpose.
 */
export function LegalPage({ page }: { page: LegalPageData }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(page.sections[0]?.id ?? "");

  // scrollspy: the last section whose top has passed 35 % of the viewport
  useEffect(() => {
    const ids = page.sections.map((s) => s.id);
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [page.sections]);

  const go = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    scrollToElement(el, { instant: !!reduce });
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <div ref={ref} className="relative pt-28 pb-24 lg:pt-36">
      <ReadingProgress target={ref} />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* the legal pages, side by side */}
        <nav aria-label={copy.label} className="-mx-1 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
          {ALL.map((p) => {
            const on = p.path === page.path;
            return (
              <AppLink
                key={p.path}
                href={p.path}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative shrink-0 rounded-full px-4 py-2 text-sm whitespace-nowrap transition-colors",
                  on ? "font-bold text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {on && (
                  <motion.span
                    layoutId="legal-tab"
                    className="absolute inset-0 -z-0 rounded-full bg-secondary ring-1 ring-border"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className="relative">{p.title}</span>
              </AppLink>
            );
          })}
        </nav>

        <p className="section-label mt-10">{copy.label}</p>
        <h1 className="mt-4 h1-display text-foreground">{page.title}</h1>
        <p className="mt-4 text-xs text-muted-foreground">
          {copy.updatedLabel} {page.updated}
        </p>

        <div
          role="note"
          className="mt-8 flex max-w-3xl gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
          <div>
            <p className="font-bold text-foreground">{copy.banner}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{copy.bannerNote}</p>
          </div>
        </div>

        <GuideStop id="l-texte">
          <div className="mt-14 grid gap-12 lg:grid-cols-12">
            <nav aria-label={copy.tocTitle} className="min-w-0 lg:col-span-3">
              <div className="lg:sticky lg:top-28">
                <p className="section-label text-muted-foreground">{copy.tocTitle}</p>
                <ol className="relative mt-4 space-y-1 border-s border-border">
                  {page.sections.map((s, i) => {
                    const on = s.id === active;
                    return (
                      <li key={s.id} className="relative">
                        {on && (
                          <motion.span
                            layoutId="legal-toc"
                            aria-hidden
                            className="absolute inset-y-0 -start-px w-0.5 rounded-full bg-primary"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <a
                          href={`#${s.id}`}
                          onClick={go(s.id)}
                          aria-current={on ? "location" : undefined}
                          className={cn(
                            "block py-1.5 ps-4 text-sm transition-colors",
                            on ? "font-bold text-foreground" : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <span className="me-2 text-xs text-accent-ink tabular-nums">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          {s.title}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </nav>

            <div className="max-w-3xl min-w-0 lg:col-span-9">
              {page.sections.map((s, i) => (
                <motion.section
                  key={s.id}
                  id={s.id}
                  className="scroll-mt-28 border-t border-border py-10 first:border-t-0 first:pt-0"
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45 }}
                >
                  <h2 className="flex items-baseline gap-3 h3-card text-foreground">
                    <span className="text-xs text-accent-ink tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {s.title}
                  </h2>
                  <div className="mt-4 space-y-3 leading-relaxed text-muted-foreground">
                    {s.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                  {s.list && (
                    <ul className="mt-4 list-disc space-y-1.5 ps-5 text-muted-foreground marker:text-primary">
                      {s.list.map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  )}
                </motion.section>
              ))}
              <p className="mt-6 border-t border-border pt-8 text-sm text-muted-foreground">
                {copy.contactTitle}{" "}
                <a
                  href={`mailto:${contacts.email}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {contacts.email}
                </a>
              </p>
            </div>
          </div>
        </GuideStop>
      </div>
    </div>
  );
}
