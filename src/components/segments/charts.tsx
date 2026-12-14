/**
 * Recharts visuals of the segment pages. This module is only loaded through
 * React.lazy inside <LazyMount>, so recharts never ships with the first paint.
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts";
import type { PieSectorDataItem } from "recharts/types/polar/Pie";
import { frNumber } from "@/lib/format";
import { articleDomain } from "./utils";

/** Charter colours (light pages): SVG attributes need literal values. */
const C = {
  primary: "#2c5697",
  soft: "#c3d3ea",
  secondary: "#e5edf7",
  foreground: "#00263e",
  muted: "#43566c",
  border: "#ccd9e8",
} as const;

const tick = { fill: C.muted, fontSize: 12 } as const;

/* ─────────────────────────── scoring grid donut ─────────────────────────── */

export function ScoringDonut({
  data,
  active,
  onSelect,
  animate,
}: {
  data: { name: string; weight: number }[];
  active: number;
  onSelect: (i: number) => void;
  animate: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="weight"
          nameKey="name"
          innerRadius="62%"
          outerRadius="86%"
          startAngle={90}
          endAngle={-270}
          paddingAngle={2}
          stroke="none"
          cursor="pointer"
          isAnimationActive={animate}
          animationDuration={900}
          activeIndex={active}
          activeShape={(props: PieSectorDataItem) => (
            <Sector {...props} outerRadius={(props.outerRadius ?? 0) + 8} />
          )}
          onClick={(_, i) => onSelect(i)}
        >
          {data.map((d, i) => (
            <Cell key={d.name} fill={i === active ? C.primary : C.soft} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}

/* ─────────────────────────── attribution prices by year ─────────────────────────── */

type YearRow = { year: string; min: number; median: number; max: number };

function YearTooltip({
  active,
  payload,
  labels,
}: TooltipProps<number, string> & { labels: { range: string; median: string } }) {
  const row = payload?.[0]?.payload as (YearRow & { range: [number, number] }) | undefined;
  if (!active || !row) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-elevated">
      <p className="font-bold text-foreground">{row.year}</p>
      <p className="mt-1 text-muted-foreground">
        {labels.range} : {frNumber(row.min)} – {frNumber(row.max)}
      </p>
      <p className="text-muted-foreground">
        {labels.median} : {frNumber(row.median)}
      </p>
    </div>
  );
}

export function PriceHistoryChart({
  years,
  yours,
  domain,
  labels,
  animate,
}: {
  years: YearRow[];
  yours: number;
  domain: [number, number];
  labels: { range: string; median: string; yours: string };
  animate: boolean;
}) {
  const data = years.map((y) => ({ ...y, range: [y.min, y.max] as [number, number] }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 24, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={C.border} strokeDasharray="3 4" />
        <XAxis dataKey="year" tickLine={false} axisLine={false} tick={tick} />
        <YAxis
          width={52}
          domain={domain}
          tickLine={false}
          axisLine={false}
          tick={tick}
          tickFormatter={(v: number) => `${frNumber(v / 1000)} k`}
        />
        <Tooltip
          cursor={{ fill: C.secondary }}
          content={<YearTooltip labels={labels} />}
          isAnimationActive={false}
        />
        <Bar
          dataKey="range"
          name={labels.range}
          fill={C.soft}
          radius={6}
          maxBarSize={48}
          isAnimationActive={animate}
        />
        <Line
          dataKey="median"
          name={labels.median}
          type="monotone"
          stroke={C.primary}
          strokeWidth={2}
          dot={{ r: 4, fill: C.primary, strokeWidth: 0 }}
          activeDot={false}
          isAnimationActive={animate}
        />
        <ReferenceLine
          y={yours}
          stroke={C.foreground}
          strokeWidth={2}
          strokeDasharray="6 4"
          label={{
            value: labels.yours,
            position: "insideTopLeft",
            fill: C.foreground,
            fontSize: 12,
            fontWeight: 700,
          }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

/* ─────────────────────────── one article: range + markers ─────────────────────────── */

export function ArticleRange({
  low,
  median,
  high,
  yours,
  animate,
}: {
  low: number;
  median: number;
  high: number;
  yours: number;
  animate: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={32}>
      <BarChart
        layout="vertical"
        data={[{ k: "a", range: [low, high] }]}
        margin={{ top: 4, right: 0, bottom: 4, left: 0 }}
      >
        <XAxis type="number" domain={articleDomain(low, high)} hide />
        <YAxis type="category" dataKey="k" hide />
        <Bar dataKey="range" fill={C.soft} radius={999} barSize={12} isAnimationActive={animate} />
        <ReferenceLine x={median} stroke={C.primary} strokeWidth={2} />
        <ReferenceDot x={yours} y="a" r={7} fill={C.foreground} stroke="#ffffff" strokeWidth={2} />
      </BarChart>
    </ResponsiveContainer>
  );
}
