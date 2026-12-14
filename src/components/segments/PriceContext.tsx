import { useId, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { AlertTriangle, Check, Info, X, type LucideIcon } from "lucide-react";
import { ProductFrame, SampleTag } from "@/components/shared/ProductFrame";
import type { PriceContextSection } from "@/content/segments";
import { fill, frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PriceHistoryChart } from "./lazyCharts";
import { LazyMount, SectionShell } from "./shared";
import { type SectionProps } from "./utils";

type Zone = keyof PriceContextSection["verdicts"];

/** State colour + icon, never colour alone (charter). */
const ZONE: Record<Zone, { cls: string; Icon: LucideIcon }> = {
  below: { cls: "border-warning/40 bg-warning/10 text-warning", Icon: AlertTriangle },
  low: { cls: "border-success/40 bg-success/10 text-success", Icon: Check },
  high: { cls: "border-info/40 bg-info/10 text-info", Icon: Info },
  above: { cls: "border-destructive/40 bg-destructive/10 text-destructive", Icon: X },
};

/** Sociétés de services: past attribution prices of a sample lot, with a price the visitor moves. */
export function PriceContext({ index, section: s }: SectionProps<PriceContextSection>) {
  const [price, setPrice] = useState(s.price.default);
  const reduce = useReducedMotion();
  const id = useId();
  const last = s.years[s.years.length - 1]!;
  const zone: Zone =
    price < last.min
      ? "below"
      : price <= last.median
        ? "low"
        : price <= last.max
          ? "high"
          : "above";
  const { cls, Icon } = ZONE[zone];
  const pct = ((price - s.price.min) / (s.price.max - s.price.min)) * 100;

  return (
    <SectionShell index={index} heading={s.heading}>
      <ProductFrame title={`app.amnay — ${s.lot}`} meta={<SampleTag />}>
        <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="border-b border-border/60 p-4 sm:p-6 lg:border-e lg:border-b-0">
            <p className="text-xs text-muted-foreground">{s.unit}</p>
            <LazyMount minHeight={300} className="mt-2 h-[300px]">
              <PriceHistoryChart
                years={s.years}
                yours={price}
                domain={[s.price.min, s.price.max]}
                labels={s.legend}
                animate={!reduce}
              />
            </LazyMount>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <span aria-hidden className="h-3 w-4 rounded-sm bg-[#c3d3ea]" />
                {s.legend.range}
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden className="size-2.5 rounded-full bg-primary" />
                {s.legend.median}
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden className="w-5 border-t-2 border-dashed border-foreground" />
                {s.legend.yours}
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-center p-5 sm:p-8">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor={id} className="text-sm text-muted-foreground">
                {s.yourPriceLabel}
              </label>
              <output htmlFor={id} className="text-2xl font-bold text-foreground">
                {frNumber(price)}{" "}
                <span className="text-sm font-normal text-muted-foreground">MAD</span>
              </output>
            </div>
            <input
              id={id}
              type="range"
              className="range-brand mt-3"
              min={s.price.min}
              max={s.price.max}
              step={s.price.step}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              style={{ ["--p" as string]: `${pct}%` }}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{frNumber(s.price.min)}</span>
              <span>{frNumber(s.price.max)}</span>
            </div>

            <p
              className={cn(
                "mt-8 flex items-start gap-2.5 rounded-lg border p-4 text-sm font-bold",
                cls,
              )}
              aria-live="polite"
            >
              <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
              {fill(s.verdicts[zone], { year: last.year })}
            </p>
            <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[
                ["Min", last.min],
                [s.legend.median, last.median],
                ["Max", last.max],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-secondary/60 px-2 py-3">
                  <dt className="text-xs text-muted-foreground">
                    {k} {last.year}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-foreground">{frNumber(Number(v))}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </ProductFrame>
    </SectionShell>
  );
}
