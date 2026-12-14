import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { OrbCanvas } from "@/components/accueil/OrbCanvas";
import { trialLinkProps } from "@/components/fx/Cta";
import { AppLink } from "@/components/shared/AppLink";
import { heroStats } from "@/config/site";
import { heroV3 } from "@/content/accueil";
import { routes } from "@/content/navigation";

/** TEMPORARY prototype (GringX-style hero study). Not linked anywhere; delete after review. */
export const Route = createFileRoute("/_site/lab-orb")({
  head: () => ({ meta: [{ title: "Lab — orb hero" }, { name: "robots", content: "noindex" }] }),
  component: LabOrb,
});

const ease = [0.22, 1, 0.36, 1] as const;

const STATS = [
  ...heroStats.map((s) => ({ value: `${s.prefix ?? ""}${s.value.toLocaleString("fr-FR")}${s.suffix ?? ""}`, label: s.label })),
  { value: "7", label: "agents IA, un par étape" },
];

function LabOrb() {
  return (
    <section className="theme-dark relative isolate min-h-[100svh] overflow-hidden bg-[#030812] text-white">
      {/* deep blue light behind the orb */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-[58%] -z-10 size-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(30,80,220,0.35)_0%,rgba(10,30,90,0.25)_35%,transparent_70%)]"
      />

      {/* the orb, with the Amnay mark glowing inside */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease }}
        className="pointer-events-none absolute top-[30rem] left-1/2 aspect-square w-[118vw] max-w-[34rem] -translate-x-1/2 -translate-y-1/2 sm:top-[34rem] lg:top-1/2 lg:left-[60%] lg:w-[min(54vw,50rem)] lg:max-w-none lg:-translate-y-[47%]"
      >
        <OrbCanvas className="size-full" />
        <img
          src="/brand/amnay-pictogram-dark.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 w-[22%] -translate-x-1/2 -translate-y-1/2 opacity-95 drop-shadow-[0_0_24px_rgba(190,215,255,0.9)] [filter:brightness(1.6)_drop-shadow(0_0_18px_rgba(170,200,255,0.95))]"
        />
      </motion.div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#030812] via-[#030812]/70 to-transparent"
      />
      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-between px-4 pt-32 pb-10 sm:px-6 lg:pt-36">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease }}
          className="max-w-[11ch] font-display text-[44px] leading-[1.02] font-normal tracking-[-0.035em] sm:text-7xl lg:text-[88px]"
        >
          {heroV3.title}
        </motion.h1>

        <div className="mt-[22rem] grid gap-10 sm:mt-[26rem] lg:mt-0 lg:grid-cols-2 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.45, ease }}
            className="max-w-md"
          >
            <p className="text-[15px] leading-relaxed text-[#b9c8dc]">{heroV3.subtitle}</p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <a
                {...trialLinkProps("lab_orb")}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#030812] transition hover:bg-[#e5edf7]"
              >
                {heroV3.primaryCta}
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <AppLink href={routes.features} className="text-sm font-bold underline underline-offset-4 hover:text-[#95bcff]">
                Voir comment ça marche
              </AppLink>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6, ease }}
            className="lg:justify-self-end"
          >
            <p className="mb-4 border-t border-white/15 pt-4 text-[11px] font-bold tracking-[0.18em] text-[#95bcff] uppercase">
              Portail marocain des marchés publics
            </p>
            <dl className="grid grid-cols-2 gap-x-10 gap-y-6">
              {STATS.map((s) => (
                <div key={s.label} className="border-l border-white/15 pl-4">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-3xl font-normal tracking-tight tabular-nums">{s.value}</dd>
                  <dd className="mt-1 max-w-[12rem] text-xs text-[#9fb2c9]">{s.label}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
