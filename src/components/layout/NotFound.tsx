import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ChevronDeco } from "@/components/brand/ChevronDeco";
import { useFinePointer } from "@/components/fx/hooks";
import { AppLink } from "@/components/shared/AppLink";
import { PoseBot3D } from "@/components/three/Scenes";
import { notFound } from "@/content/common";
import { mainNav, routes } from "@/content/navigation";

/** Styled 404, rendered inside the site layout. */
export function NotFound() {
  const links = mainNav.flatMap((i) =>
    i.kind === "link" ? [{ label: i.label, href: i.href }] : i.entries.slice(0, 1),
  );
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden pt-28 pb-20">
      <ChevronDeco className="absolute top-1/2 -end-40 hidden w-[520px] -translate-y-1/2 lg:block" />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* desktop: the confused agent beside the copy */}
        <figure className="absolute top-1/2 right-6 hidden w-80 -translate-y-1/2 flex-col items-center gap-3 text-center lg:flex">
          <PoseBot3D pose="confused" className="size-80" />
          <figcaption className="type-meta text-muted-foreground">{notFound.mascot}</figcaption>
        </figure>
        <LostDigits code={notFound.code} />
        <h1 className="h1-display mt-4 max-w-2xl text-foreground">{notFound.title}</h1>
        <p className="mt-5 max-w-xl text-muted-foreground">{notFound.body}</p>
        {/* mobile / tablet: the confused agent under the copy */}
        <figure className="mt-8 flex items-center gap-4 lg:hidden">
          <PoseBot3D pose="confused" tile className="size-28 shrink-0" />
          <figcaption className="type-meta text-muted-foreground">{notFound.mascot}</figcaption>
        </figure>
        <AppLink
          href={routes.home}
          className="type-label mt-9 inline-flex h-12 items-center rounded-lg bg-primary px-6 text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {notFound.home}
        </AppLink>
        <p className="section-label mt-14">{notFound.links}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {links.map((l, i) => (
            <motion.li
              key={l.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.07 }}
            >
              <AppLink
                href={l.href}
                className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {l.label}
                <ArrowUpRight
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </AppLink>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Each digit floats on its own, like a loose sheet, and drifts away from the cursor. */
function LostDigits({ code }: { code: string }) {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 14 });
  const sy = useSpring(py, { stiffness: 50, damping: 14 });
  useEffect(() => {
    if (!fine || reduce) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, reduce, px, py]);
  return (
    <p aria-label={code} className="flex text-[clamp(120px,22vw,240px)] leading-none font-bold">
      {code.split("").map((d, i) => (
        <Digit key={i} d={d} i={i} sx={sx} sy={sy} still={!!reduce} />
      ))}
    </p>
  );
}

const DIGIT_POSE = [
  { r: -8, y: 6, k: -26 },
  { r: 5, y: -10, k: 18 },
  { r: -3, y: 12, k: -14 },
];

function Digit({
  d,
  i,
  sx,
  sy,
  still,
}: {
  d: string;
  i: number;
  sx: ReturnType<typeof useSpring>;
  sy: ReturnType<typeof useSpring>;
  still: boolean;
}) {
  const pose = DIGIT_POSE[i % DIGIT_POSE.length]!;
  const x = useTransform(sx, (v) => -v * pose.k * 2);
  const y = useTransform(sy, (v) => -v * pose.k * 1.4);
  return (
    <motion.span aria-hidden className="inline-block" style={still ? {} : { x, y }}>
      <motion.span
        className="text-outline inline-block"
        initial={still ? false : { opacity: 0, y: 60, rotate: pose.r * 3 }}
        animate={
          still
            ? { rotate: pose.r }
            : { opacity: 1, y: [pose.y, pose.y - 14, pose.y], rotate: [pose.r, pose.r + 3, pose.r] }
        }
        transition={
          still
            ? {}
            : {
                opacity: { duration: 0.5, delay: i * 0.12 },
                y: { duration: 4 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
                rotate: { duration: 5 + i, repeat: Infinity, ease: "easeInOut" },
              }
        }
      >
        {d}
      </motion.span>
    </motion.span>
  );
}
