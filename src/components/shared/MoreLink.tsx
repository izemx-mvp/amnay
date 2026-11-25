import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/shared/AppLink";
import { cn } from "@/lib/utils";

/** Inline "see more" link pointing to a deeper page. */
export function MoreLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <AppLink
      href={href}
      className={cn(
        /* text-accent-ink: bleu franc on light and brume, bleu clair on dark */
        "group type-label inline-flex min-h-11 items-center gap-2 tracking-[0.06em] text-accent-ink uppercase",
        className,
      )}
    >
      <span className="border-b-2 border-current/40 pb-0.5 group-hover:border-current">
        {label}
      </span>
      <ArrowRight
        className="size-3.5 transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </AppLink>
  );
}
