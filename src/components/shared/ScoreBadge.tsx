import { AlertTriangle, Check, Info, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";

type ScoreBadgeProps = {
  score: number;
  countUp?: boolean;
  className?: string;
};

type Tone = { cls: string; Icon: LucideIcon; label: string };

/** State colour + icon + label, never colour alone (charter v1.0). */
function toneOf(score: number): Tone {
  if (score >= 90)
    return { cls: "bg-success/10 text-success border-success/40", Icon: Check, label: "excellent" };
  if (score >= 75) return { cls: "bg-info/10 text-info border-info/40", Icon: Info, label: "bon" };
  if (score >= 65)
    return {
      cls: "bg-warning/10 text-warning border-warning/40",
      Icon: AlertTriangle,
      label: "moyen",
    };
  return {
    cls: "bg-destructive/10 text-destructive border-destructive/40",
    Icon: X,
    label: "faible",
  };
}

/** Score badge: success ≥ 90, info ≥ 75, warning ≥ 65, error below. */
export function ScoreBadge({ score, countUp = false, className }: ScoreBadgeProps) {
  const { cls, Icon, label } = toneOf(score);
  return (
    <span
      title={`Score ${score}/100 : ${label}`}
      className={cn(
        "inline-flex h-8 min-w-14 items-center justify-center gap-1 rounded-lg border px-2 text-sm font-bold tabular-nums",
        cls,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden strokeWidth={2.5} />
      {countUp ? <CountUp value={score} duration={1.1} /> : score}
      <span className="sr-only"> sur 100, {label}</span>
    </span>
  );
}
