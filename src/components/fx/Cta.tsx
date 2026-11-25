import type { MouseEvent, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/shared/AppLink";
import { urls } from "@/config/site";
import { routes } from "@/content/navigation";
import { cn } from "@/lib/utils";
import { buildTrialUrl, pushDataLayer } from "@/lib/tracking";
import { Magnetic } from "./Magnetic";

type CtaProps = {
  children: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Where the click came from, for the dataLayer event. */
  surface: string;
  /** Stretch to the full width of the parent. */
  block?: boolean;
};

/* Labels and buttons 14/20 700; 44px minimum touch target. */
const sizes = {
  sm: "h-11 px-4",
  md: "h-11 px-5",
  lg: "h-12 px-6",
} as const;

/** Trial link: SSR renders the bare URL, stored UTMs are appended at click time. */
export function trialLinkProps(surface: string) {
  return {
    href: urls.trialUrl,
    target: "_blank",
    rel: "noreferrer",
    "data-cta": "trial",
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      e.currentTarget.href = buildTrialUrl();
      pushDataLayer("cta_click", { cta: "trial", surface });
    },
  } as const;
}

/** Primary trial CTA: solid cuivre, magnetic on desktop, UTMs appended. */
export function TrialCta({ children, className, size = "lg", surface, block }: CtaProps) {
  return (
    <Magnetic className={block ? "flex w-full" : "inline-flex"}>
      <a
        {...trialLinkProps(surface)}
        className={cn(
          "group type-label inline-flex items-center justify-center gap-2 rounded-lg bg-primary whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90",
          sizes[size],
          block && "w-full",
          className,
        )}
      >
        {children}
        <ArrowRight
          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden
        />
      </a>
    </Magnetic>
  );
}

/** Secondary CTA (demo by default): outlined button on the current surface. */
export function DemoCta({
  children,
  className,
  size = "lg",
  surface,
  block,
  href = routes.demo,
}: CtaProps & { href?: string }) {
  return (
    <AppLink
      href={href}
      data-cta="demo"
      onClick={() => pushDataLayer("cta_click", { cta: "demo", surface })}
      className={cn(
        "type-label inline-flex items-center justify-center gap-2 rounded-lg border border-border-strong bg-transparent whitespace-nowrap text-foreground transition-colors hover:border-foreground hover:bg-foreground/[0.04]",
        sizes[size],
        block && "w-full",
        className,
      )}
    >
      {children}
    </AppLink>
  );
}
