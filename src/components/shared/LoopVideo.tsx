import { useEffect, useRef, useState } from "react";
import { useLoop } from "@/components/fx/hooks";
import { cn } from "@/lib/utils";

/** Seconds before the end at which the clip starts fading back to the still. */
const FADE_BEFORE_END = 0.7;

type LoopVideoProps = {
  src: string;
  /** False keeps the still visible (e.g. cards at the back of the ring). */
  active?: boolean;
  className?: string | undefined;
};

/**
 * Silent looping animation laid over its still image (parent must be `relative`).
 * The <img> underneath carries the alt text and stays visible while loading, if
 * the video fails, and under prefers-reduced-motion. The file is only fetched once
 * on screen. Clips don't end on their first frame, so each loop fades through the
 * still instead of jumping.
 */
export function LoopVideo({ src, active = true, className }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const run = useLoop(ref) && active;
  const [load, setLoad] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (run) setLoad(true);
  }, [run]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !load) return;
    if (run) {
      el.muted = true; // React doesn't render the attribute; autoplay policies need it
      el.play().catch(() => setVisible(false)); // autoplay refused: the still remains
    } else {
      el.pause();
    }
  }, [run, load]);

  return (
    <video
      ref={ref}
      src={load ? src : undefined}
      muted
      playsInline
      disablePictureInPicture
      preload="none"
      aria-hidden
      tabIndex={-1}
      onPlaying={() => setVisible(true)}
      onTimeUpdate={(e) => {
        const { currentTime, duration } = e.currentTarget;
        if (duration - currentTime < FADE_BEFORE_END) setVisible(false);
      }}
      onEnded={(e) => {
        e.currentTarget.currentTime = 0;
        if (run) e.currentTarget.play().catch(() => setVisible(false));
      }}
      onError={() => setVisible(false)}
      className={cn(
        "pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-500 select-none",
        className,
        !(visible && active) && "opacity-0",
      )}
    />
  );
}
