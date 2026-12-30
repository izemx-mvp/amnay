import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LoopVideo } from "@/components/shared/LoopVideo";
import { agentImage, type AgentKey } from "@/config/images";
import { cn } from "@/lib/utils";

type AgentPortraitProps = {
  agent: AgentKey;
  className?: string | undefined;
  /** Optional caption under the image (agent name + role). */
  caption?: { name: string; role: string } | undefined;
  /** Above the fold: eager loading. */
  priority?: boolean;
  /**
   * "bare": the image alone, melted into a dark section (radial mask).
   * "tile": a dark rounded card, for light sections (the art sits on dark brown).
   */
  frame?: "bare" | "tile";
};

/**
 * One of the 7 agents (the white cube with its accessory), crossfading when the
 * agent changes. The art is square on a dark warm brown, so it needs a dark
 * surface: melted into `.theme-dark` ("bare") or inside its own dark tile.
 */
export function AgentPortrait({
  agent,
  className,
  caption,
  priority = false,
  frame = "bare",
}: AgentPortraitProps) {
  const reduce = useReducedMotion();
  const img = agentImage(agent);
  if (!img) return null;

  return (
    <figure
      className={cn(
        "relative",
        frame === "tile" &&
          "theme-dark overflow-hidden rounded-2xl border border-border shadow-elevated",
        className,
      )}
    >
      <div className="relative aspect-square w-full">
        <AnimatePresence initial={false}>
          <motion.div
            key={agent}
            className={cn("absolute inset-0", frame === "bare" && "mask-edge-soft mix-blend-lighten")}
            initial={reduce ? false : { opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04, y: -6 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              src={img.src}
              width={img.width}
              height={img.height}
              alt={img.alt}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="size-full object-cover select-none"
            />
            {img.video && <LoopVideo src={img.video.src} />}
          </motion.div>
        </AnimatePresence>
      </div>
      {caption && (
        <figcaption className="relative border-t border-border px-5 py-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={agent}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              <p className="type-label tracking-[0.08em] text-accent-ink uppercase">
                Agent {caption.name}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">{caption.role}</p>
            </motion.div>
          </AnimatePresence>
        </figcaption>
      )}
    </figure>
  );
}
