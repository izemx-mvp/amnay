import { useReducedMotion } from "framer-motion";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { ArticlePricesSection } from "@/content/segments";
import { frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArticleRange } from "./lazyCharts";
import { LazyMount, SectionShell } from "./shared";
import { articleDomain, type SectionProps } from "./utils";

const at = (v: number, [a, b]: [number, number]) => ((v - a) / (b - a)) * 100;

/** Fournisseurs: each article's past attribution range with the supplier's price, then the whole bid. */
export function ArticlePrices({ index, section: s }: SectionProps<ArticlePricesSection>) {
  const reduce = useReducedMotion();
  const sum = (k: "low" | "median" | "high" | "yours") =>
    s.articles.reduce((n, a) => n + a.qty * a[k], 0);
  const total = { low: sum("low"), median: sum("median"), high: sum("high"), yours: sum("yours") };
  const gap = ((total.yours - total.median) / total.median) * 100;
  const totalDomain = articleDomain(total.low, total.high);

  return (
    <SectionShell index={index} heading={s.heading} sable>
      <ProductFrame title="app.amnay — Prix d'attribution" meta={<SampleTag />}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border/60 px-5 py-3 text-xs text-muted-foreground">
          <span>{s.unit}</span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-5 rounded-full bg-[#c3d3ea]" />
            {s.labels.range}
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-0.5 bg-primary" />
            {s.labels.median}
          </span>
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-3 rounded-full border-2 border-card bg-foreground ring-1 ring-foreground"
            />
            {s.labels.yours}
          </span>
        </div>

        <ul className="divide-y divide-border/40">
          {s.articles.map((a) => {
            const domain = articleDomain(a.low, a.high);
            return (
              <li
                key={a.name}
                className="grid items-center gap-x-6 gap-y-2 px-5 py-4 md:grid-cols-[220px_minmax(0,1fr)_120px]"
              >
                <p className="text-sm">
                  <span className="block font-bold text-foreground">{a.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {s.labels.qty} {frNumber(a.qty)}
                  </span>
                </p>
                <div>
                  <LazyMount minHeight={32}>
                    <ArticleRange
                      low={a.low}
                      median={a.median}
                      high={a.high}
                      yours={a.yours}
                      animate={!reduce}
                    />
                  </LazyMount>
                  {/* range ends, aligned with the bar (same domain as the chart) */}
                  <div className="relative h-4 text-[11px] text-muted-foreground">
                    <span
                      className="absolute -translate-x-1/2"
                      style={{ left: `${at(a.low, domain)}%` }}
                    >
                      {frNumber(a.low)}
                    </span>
                    <span
                      className="absolute -translate-x-1/2"
                      style={{ left: `${at(a.high, domain)}%` }}
                    >
                      {frNumber(a.high)}
                    </span>
                  </div>
                </div>
                <p className="text-sm md:text-end">
                  <span className="text-xs text-muted-foreground md:block">{s.labels.yours} </span>
                  <span className="font-bold text-foreground">{frNumber(a.yours)}</span>
                </p>
              </li>
            );
          })}
        </ul>

        {/* the whole bid */}
        <div className="grid gap-6 border-t border-border bg-secondary/40 px-5 py-6 md:grid-cols-[220px_minmax(0,1fr)_120px] md:gap-x-6">
          <div>
            <p className="text-xs text-muted-foreground">{s.labels.total}</p>
            <p className="text-2xl font-bold text-foreground">
              {frNumber(total.yours)} <span className="text-sm font-normal">MAD HT</span>
            </p>
          </div>
          <div className="self-center">
            <p className="text-xs text-muted-foreground">
              {s.labels.estimated} : {frNumber(total.low)} – {frNumber(total.high)} MAD HT
            </p>
            <div className="relative mt-3 h-3" aria-hidden>
              <span
                className="absolute inset-y-0 rounded-full bg-[#c3d3ea]"
                style={{
                  left: `${at(total.low, totalDomain)}%`,
                  right: `${100 - at(total.high, totalDomain)}%`,
                }}
              />
              <span
                className="absolute -inset-y-1 w-0.5 bg-primary"
                style={{ left: `${at(total.median, totalDomain)}%` }}
              />
              <span
                className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-foreground"
                style={{ left: `${at(total.yours, totalDomain)}%` }}
              />
            </div>
          </div>
          <div className="md:text-end">
            <p className="text-xs text-muted-foreground">{s.labels.verdict}</p>
            <p className={cn("text-2xl font-bold", gap <= 0 ? "text-success" : "text-warning")}>
              {gap > 0 ? "+" : "−"}
              {frNumber(Math.abs(gap), 1)} %
            </p>
          </div>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}
