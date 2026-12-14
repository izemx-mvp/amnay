import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/shared/AppLink";
import { cn } from "@/lib/utils";

export const ease = [0.22, 1, 0.36, 1] as const;

/** The page's one heading style: large, light, tight. */
export const display = "font-display font-normal tracking-[-0.035em] text-white";
export const h2 = cn(display, "text-[38px] leading-[1.05] sm:text-6xl lg:text-[72px]");
export const muted = "text-[#9fb2c9]";
export const label = "text-[11px] font-bold tracking-[0.18em] text-[#95bcff] uppercase";

/** Lines rise out of a soft blur, once. */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const Comp = as === "li" ? motion.li : motion.div;
  return (
    <Comp
      ref={ref as never}
      initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
      animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
      transition={{ duration: 0.9, delay, ease }}
      className={className}
    >
      {children}
    </Comp>
  );
}

export function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <AppLink
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-sm font-bold text-white underline decoration-white/30 underline-offset-4 transition hover:decoration-[#95bcff]",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </AppLink>
  );
}

/** Soft pool of blue light, placed behind a section's focal point. */
export function Glow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute -z-10 rounded-full bg-[radial-gradient(circle,rgba(30,80,220,0.28)_0%,rgba(10,30,90,0.18)_40%,transparent_70%)]",
        className,
      )}
    />
  );
}
