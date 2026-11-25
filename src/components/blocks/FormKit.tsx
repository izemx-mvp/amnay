import { useEffect, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Magnetic } from "@/components/fx/Magnetic";
import { PoseBot3D } from "@/components/three/Scenes";
import { forms } from "@/content/common";
import { cn } from "@/lib/utils";

/** Shared form primitives: floating-label fields, chip groups, success state. */

export const inputCls =
  "peer h-14 w-full rounded-lg border bg-card px-4 pt-5 text-base text-foreground outline-none transition-colors focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Field({
  label,
  error,
  floated,
  prefix,
  multiline,
  children,
}: {
  label: string;
  error: string | undefined;
  /** Label always floated (selects). */
  floated?: boolean;
  /** Fixed prefix inside the field (e.g. +212). */
  prefix?: string;
  /** Textarea: label pinned to the top edge. */
  multiline?: boolean;
  children: (id: string, className: string) => ReactNode;
}) {
  const id = useId();
  const cls = cn(inputCls, error ? "border-destructive" : "border-input", prefix && "ps-16");
  const errorId = `${id}-error`;
  return (
    <div>
      <div className="relative">
        {children(id, cls)}
        {prefix && (
          <span className="pointer-events-none absolute start-4 bottom-[9px] text-base text-muted-foreground">
            {prefix}
          </span>
        )}
        <label
          htmlFor={id}
          className={cn(
            "pointer-events-none absolute start-4 origin-[0_0] scale-[0.8] text-sm text-muted-foreground transition-transform duration-200",
            multiline ? "top-2" : "top-1/2 -translate-y-[130%]",
            !floated &&
              !multiline &&
              !prefix &&
              "peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:-translate-y-[130%] peer-focus:scale-[0.8] peer-focus:text-primary",
          )}
        >
          {label}
        </label>
      </div>
      <ErrorText id={errorId} message={error} />
    </div>
  );
}

export function ErrorText({ message, id }: { message: string | undefined; id?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          id={id}
          role="alert"
          className="type-meta mt-1.5 text-destructive"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** Single-choice chips bound to a hidden form value. */
export function ChipGroup({
  legend,
  options,
  value,
  onChange,
  error,
}: {
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  error: string | undefined;
}) {
  return (
    <fieldset>
      <legend className="type-label text-foreground">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={value === s}
            onClick={() => onChange(s)}
            className={cn(
              "type-label min-h-11 rounded-lg border px-4 py-2 transition-colors",
              value === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-card text-foreground hover:border-primary",
            )}
          >
            {s}
          </button>
        ))}
      </div>
      <ErrorText message={error} />
    </fieldset>
  );
}

export function SubmitButton({ children, pending }: { children: ReactNode; pending: boolean }) {
  // Disabled until hydrated: a pre-hydration click would do a native GET and put the lead in the URL.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <Magnetic className="flex">
      <button
        type="submit"
        disabled={pending || !ready}
        className="type-label h-12 w-full rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70"
      >
        {pending ? forms.sending : children}
      </button>
    </Magnetic>
  );
}

export function FormShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-xl border border-border bg-card p-6 shadow-elevated sm:p-9">
      {children}
    </div>
  );
}

export function Success({ title, message }: { title: string; message: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="flex min-h-[420px] flex-col items-center justify-center text-center"
      initial={reduce ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      role="status"
    >
      {/* the agent gives a thumbs-up: springs in, then idles */}
      <motion.div
        initial={reduce ? false : { scale: 0.3, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.1 }}
      >
        <PoseBot3D pose="thumbsUp" popIn tile className="size-40 sm:size-44" />
      </motion.div>
      <p className="h3-card mt-6 text-foreground">{title}</p>
      <p className="mt-2 max-w-sm text-muted-foreground">{message}</p>
    </motion.div>
  );
}

/** Moroccan phone: accepts 06…, 6…, +212 6…, with spaces/dots/dashes. */
export const phoneRegex = /^(\+?212|0)?\s?[5-7]([\s.-]?\d){8}$/;
