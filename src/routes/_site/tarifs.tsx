import { useCallback, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Check, Clock, CreditCard, Landmark, Smartphone } from "lucide-react";
import { CostComparator } from "@/components/blocks/CostComparator";
import { CreditSimulator } from "@/components/blocks/CreditSimulator";
import { CtaBand } from "@/components/blocks/CtaBand";
import { FaqAccordion } from "@/components/blocks/FaqAccordion";
import { FoundersPass } from "@/components/blocks/FoundersPass";
import { PageHero } from "@/components/blocks/PageHero";
import { PricingTable } from "@/components/blocks/PricingTable";
import { TrialCta } from "@/components/fx/Cta";
import { GuideStop } from "@/components/layout/GuideBot";
import { CoinPile, CreditCoinScene } from "@/components/sections/pricing/Coins";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { creditCosts, packs, type Plan, type PlanId } from "@/config/site";
import { foundersPassCopy } from "@/content/blocks";
import { cta } from "@/content/common";
import { pickFaq } from "@/content/faq";
import { foundersHero } from "@/content/fondateurs";
import { routes } from "@/content/navigation";
import {
  comparatorSection,
  creditsSection as credits,
  packsSection,
  paymentSection as pay,
  plansSection,
  pricingCta,
  pricingFaq,
  pricingFounders,
  pricingHero,
  pricingMeta,
  simulatorSection,
  trialSection,
} from "@/content/tarifs";
import { fill, frNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/tarifs")({
  head: () => ({ meta: [{ title: pricingMeta.title }] }),
  component: PricingRoute,
});

const PLANS_ID = "formules";

function PricingRoute() {
  const [recommended, setRecommended] = useState<PlanId>("pro");
  const onRecommend = useCallback((p: Plan) => setRecommended(p.id), []);

  return (
    <>
      <PageHero
        {...pricingHero}
        className="pb-0 lg:pb-4"
        aside={
          <CreditCoinScene
            front={pricingHero.coinFront}
            back={pricingHero.coinBack}
            caption={pricingHero.coinCaption}
          />
        }
      />
      <GuideStop id="t-formules">
        <PricingTable id={PLANS_ID} heading={plansSection} recommendedId={recommended} />
      </GuideStop>
      <GuideStop id="t-credits">
        <Credits />
      </GuideStop>
      <GuideStop id="t-simulateur">
        <CreditSimulator
          heading={simulatorSection}
          onRecommend={onRecommend}
          plansHref={`${routes.pricing}#${PLANS_ID}`}
        />
      </GuideStop>
      <GuideStop id="t-calcul">
        <CostComparator heading={comparatorSection} />
      </GuideStop>
      <GuideStop id="t-packs">
        <Packs />
      </GuideStop>
      <GuideStop id="t-essai">
        <Trial />
      </GuideStop>
      <GuideStop id="t-paiement">
        <Payment />
      </GuideStop>
      <GuideStop id="t-fondateurs">
        <FoundersPass
          heading={{
            ...pricingFounders,
            title: foundersHero.title,
            highlight: foundersHero.highlight,
          }}
          cta={{ label: foundersPassCopy.more, href: routes.founders }}
        />
      </GuideStop>
      <GuideStop id="t-faq">
        <FaqAccordion heading={pricingFaq} items={pickFaq(pricingFaq.ids)} />
      </GuideStop>
      <GuideStop id="t-cta">
        <CtaBand title={pricingCta.title} highlight={pricingCta.highlight} surface="pricing_final" />
      </GuideStop>
    </>
  );
}

/* ─────────────────────────── credits: equation + receipt + tanks ─────────────────────────── */

function Credits() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const tilt = useTransform(scrollYProgress, [0, 1], [-7, -1.5]);
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...credits} />

        {/* the equation */}
        <p className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 text-[40px] leading-[48px] font-bold md:text-[48px] md:leading-[56px]">
          <span className="text-foreground">{credits.equation.left}</span>
          <motion.span
            className="text-muted-foreground"
            animate={reduce ? {} : { scale: [1, 1.25, 1] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          >
            =
          </motion.span>
          <span className="text-primary">{credits.equation.right}</span>
        </p>

        <div ref={ref} className="mt-16 grid gap-14 lg:grid-cols-12">
          {/* the receipt, printed out of a slot */}
          <div className="min-w-0 lg:col-span-6">
            <div aria-hidden className="mx-auto h-3 max-w-[480px] rounded-full bg-[#00263e] shadow-[inset_0_-2px_0_rgba(255,255,255,0.12)]" />
            <div className="mx-auto -mt-1.5 max-w-[440px] overflow-hidden pb-10">
              <motion.div
                style={reduce ? {} : { rotate: tilt }}
                initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
                whileInView={{ clipPath: "inset(0 0 0% 0)" }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                className="origin-top"
              >
                <div
                  className="bg-[#ffffff] px-7 pt-7 pb-10 shadow-[0_24px_40px_-24px_rgba(0,38, 62,0.45)]"
                  style={{
                    WebkitMask:
                      "radial-gradient(circle 7px at 50% 100%, transparent 6.5px, #000 7px) bottom / 18px 100% repeat-x",
                    mask: "radial-gradient(circle 7px at 50% 100%, transparent 6.5px, #000 7px) bottom / 18px 100% repeat-x",
                  }}
                >
                  <p className="text-center text-xs font-bold tracking-[0.3em] text-foreground uppercase">
                    {credits.receiptTitle}
                  </p>
                  <p className="mt-1 text-center text-xs text-muted-foreground">{credits.tableTitle}</p>
                  <div aria-hidden className="my-5 border-t-2 border-dashed border-border" />
                  <table className="w-full table-fixed border-collapse text-sm">
                    <colgroup>
                      <col />
                      <col className="w-24" />
                    </colgroup>
                    <thead className="sr-only">
                      <tr>
                        <th scope="col">{credits.operationLabel}</th>
                        <th scope="col">{credits.costLabel}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {credits.operations.map((op) => (
                        <tr key={op.label} className="align-top">
                          <th scope="row" className="min-w-0 py-2 pe-3 text-start font-normal break-words">
                            <span className="flex items-baseline gap-2 text-foreground">
                              {op.label}
                              <span aria-hidden className="mb-1 min-w-4 flex-1 border-b border-dotted border-foreground/25" />
                            </span>
                            {op.note && (
                              <span className="mt-0.5 block text-xs text-muted-foreground">{op.note}</span>
                            )}
                          </th>
                          <td className="py-2 text-end whitespace-nowrap tabular-nums">
                            <span
                              className={cn(
                                "font-bold",
                                op.cost === credits.included ? "text-success" : "text-foreground",
                              )}
                            >
                              {op.cost}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div aria-hidden className="my-5 border-t-2 border-dashed border-border" />
                  <p className="text-center text-xs tracking-wider text-muted-foreground uppercase">
                    {credits.receiptFooter}
                  </p>
                  {/* barcode */}
                  <div aria-hidden className="mx-auto mt-4 flex h-8 w-40 items-stretch gap-[2px]">
                    {Array.from({ length: 34 }).map((_, i) => (
                      <span
                        key={i}
                        className="bg-foreground/70"
                        style={{ width: [1, 2, 1, 3, 1, 2][i % 6] }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* rules + order */}
          <div className="min-w-0 lg:col-span-6 lg:pt-6">
            <h3 className="section-label text-muted-foreground">{credits.rulesTitle}</h3>
            <ul className="mt-4 space-y-4">
              {credits.rules.map((r, i) => (
                <motion.li
                  key={r}
                  className="flex gap-3 text-foreground"
                  initial={reduce ? false : { opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Check className="size-3 text-primary" aria-hidden />
                  </span>
                  {r}
                </motion.li>
              ))}
            </ul>
            <h3 className="section-label mt-12 text-muted-foreground">{credits.orderTitle}</h3>
            <Tanks labels={credits.order} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Three tanks that empty in turn: offered, then included, then purchased credits. */
function Tanks({ labels }: { labels: readonly string[] }) {
  const reduce = useReducedMotion();
  const levels = [
    [1, 0, 0, 0, 0, 1],
    [1, 1, 0, 0, 0, 1],
    [1, 1, 1, 0.45, 0.45, 1],
  ];
  const shades = ["bg-success/60", "bg-primary/70", "bg-[#95bcff]"];
  return (
    <ol className="mt-5 flex items-end gap-3 sm:gap-5">
      {labels.map((l, i) => (
        <li key={l} className="flex flex-1 items-end gap-3 sm:gap-5">
          <div className="flex-1">
            <div className="relative h-36 overflow-hidden rounded-2xl border-2 border-border bg-card">
              <motion.div
                className={cn("absolute inset-x-0 bottom-0 origin-bottom", shades[i])}
                style={{ height: "100%" }}
                animate={reduce ? { scaleY: 1 } : { scaleY: levels[i] ?? [1] }}
                transition={
                  reduce
                    ? {}
                    : { duration: 9, repeat: Infinity, ease: "easeInOut", times: [0, 0.2, 0.42, 0.62, 0.9, 1] }
                }
              />
              {/* gauge ticks */}
              <div aria-hidden className="absolute inset-y-3 right-2 flex flex-col justify-between">
                {[0, 1, 2, 3].map((t) => (
                  <span key={t} className="h-px w-2 bg-foreground/25" />
                ))}
              </div>
              <span className="absolute top-2 left-3 text-xs font-bold text-foreground">{i + 1}</span>
            </div>
            <p className="mt-2 text-center text-sm text-foreground">{l}</p>
          </div>
          {i < labels.length - 1 && (
            <ArrowRight className="mb-12 size-4 shrink-0 text-muted-foreground" aria-hidden />
          )}
        </li>
      ))}
    </ol>
  );
}

/* ─────────────────────────── packs: coin piles ─────────────────────────── */

const PILE_COINS = [3, 6, 11, 18];

function Packs() {
  const reduce = useReducedMotion();
  return (
    <section className="section-sable relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeader {...packsSection}>
          <p className="mt-6 max-w-xl text-muted-foreground">{packsSection.lead}</p>
        </SectionHeader>
        <ol className="mt-16 grid grid-cols-2 items-end gap-x-6 gap-y-14 md:grid-cols-4">
          {packs.map((p, i) => {
            const perCredit = p.price / p.credits;
            const bonus = Math.round((creditCosts.madPerCredit / perCredit - 1) * 100);
            return (
              <li key={p.id} className="flex flex-col items-center text-center">
                <div className="relative flex min-h-[150px] flex-col items-center justify-end gap-3 md:min-h-[290px]">
                  {bonus > 0 && (
                    <motion.span
                      className="rotate-[6deg] rounded-full bg-success px-2.5 py-1 text-xs font-bold whitespace-nowrap text-white shadow-elevated"
                      initial={reduce ? false : { scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.9 + i * 0.15, type: "spring", stiffness: 300, damping: 14 }}
                    >
                      {fill(packsSection.bonus, { n: bonus })}
                    </motion.span>
                  )}
                  <CoinPile count={PILE_COINS[i] ?? 4} width={76} delay={i * 0.15} />
                </div>
                <div aria-hidden className="mt-1 h-3 w-28 rounded-[50%] bg-[#00263e]/10 blur-[2px]" />
                <p className="mt-5 text-xl font-bold text-foreground">{p.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {frNumber(p.credits)} {packsSection.creditsLabel}
                </p>
                <p className="mt-3 text-3xl font-bold text-foreground">
                  {frNumber(p.price)} <span className="text-xs font-normal text-muted-foreground">MAD</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {fill(packsSection.perCredit, { p: frNumber(perCredit, 2) })}
                </p>
              </li>
            );
          })}
        </ol>
        <p className="mt-12 inline-flex items-center gap-2 text-xs text-success">
          <Clock className="size-3.5" aria-hidden />
          {packsSection.neverExpire}
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────── trial: 14-day calendar ─────────────────────────── */

function Trial() {
  const reduce = useReducedMotion();
  const days = Number(trialSection.terms[0]?.value ?? 14);
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeader {...trialSection} />
          <dl className="mt-10 grid grid-cols-2 gap-y-8 border-t border-border pt-8 sm:grid-cols-4">
            {trialSection.terms.map((t) => (
              <div key={t.label} className="border-border sm:border-s sm:ps-5 sm:first:border-s-0 sm:first:ps-0">
                <dt className="sr-only">{t.label}</dt>
                <dd className="text-5xl font-bold text-foreground">{t.value}</dd>
                <dd className="mt-1 text-xs tracking-wider text-muted-foreground uppercase">{t.label}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground">
            {trialSection.notes.map((n) => (
              <li key={n} className="flex items-center gap-2">
                <Check className="size-4 text-success" aria-hidden />
                {n}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <TrialCta surface="pricing_trial">{cta.trialLong}</TrialCta>
          </div>
        </div>

        {/* calendar */}
        <div className="lg:col-span-6 [perspective:1400px]">
          <motion.div
            aria-hidden
            className="relative mx-auto max-w-[460px] rounded-3xl border border-border bg-card p-6 shadow-elevated"
            initial={reduce ? false : { rotateX: 30, rotateZ: -4, opacity: 0, y: 40 }}
            whileInView={{ rotateX: 12, rotateZ: -3, opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* binder rings */}
            <div className="absolute -top-3 left-0 flex w-full justify-around px-16">
              {[0, 1, 2].map((r) => (
                <span key={r} className="h-7 w-2.5 rounded-full bg-[#00263e] shadow-md" />
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2 pt-4">
              {Array.from({ length: days }).map((_, d) => {
                const last = d === days - 1;
                return (
                  <motion.div
                    key={d}
                    className={cn(
                      "relative flex aspect-square flex-col items-center justify-center rounded-xl border text-sm font-bold",
                      last
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-foreground",
                    )}
                    initial={reduce || last ? false : { backgroundColor: "rgba(44,86, 151,0)" }}
                    whileInView={last ? {} : { backgroundColor: "rgba(44,86, 151,0.12)" }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 + d * 0.08, duration: 0.3 }}
                  >
                    <span className="text-[10px] font-normal opacity-70">{trialSection.dayPrefix}</span>
                    {d + 1}
                    {!last && (
                      <motion.span
                        className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"
                        initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.7 + d * 0.08 }}
                      >
                        <Check className="size-2.5" strokeWidth={3} />
                      </motion.span>
                    )}
                  </motion.div>
                );
              })}
            </div>
            <p className="mt-5 text-end text-sm font-bold text-primary">{trialSection.decision} →</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── payment ─────────────────────────── */

function Payment() {
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeader {...pay} />
          <ul className="mt-12 border-t border-border">
            {pay.methods.map((m, i) => (
              <li
                key={m.id}
                className="flex flex-wrap items-start justify-between gap-4 border-b border-border py-6"
              >
                <div className="flex max-w-md gap-4">
                  <span
                    className={cn(
                      "inline-flex size-11 shrink-0 items-center justify-center rounded-xl",
                      m.available ? "bg-primary/10 text-primary" : "bg-foreground/5 text-muted-foreground",
                    )}
                  >
                    {m.id === "virement" ? (
                      <Landmark className="size-5" aria-hidden />
                    ) : m.id === "stripe" ? (
                      <CreditCard className="size-5" aria-hidden />
                    ) : (
                      <Smartphone className="size-5" aria-hidden />
                    )}
                  </span>
                  <div>
                  <h3
                    className={cn(
                      "text-xl font-bold",
                      m.available ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {m.label}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{m.detail}</p>
                  </div>
                </div>
                {i === 0 && (
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-foreground">
                    {pay.default}
                  </span>
                )}
                {!m.available && (
                  <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                    {pay.soon}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground">
            <span className="flex items-center gap-2">
              <Check className="size-4 text-primary" aria-hidden />
              {pay.invoices}
            </span>
            <span className="flex items-center gap-2">
              <Check className="size-4 text-primary" aria-hidden />
              {pay.noCut}
            </span>
          </p>
        </div>

        <div className="lg:col-span-5 lg:pt-24">
          <div className="border-light rounded-3xl bg-secondary p-7">
            <h3 className="section-label">{pay.changesTitle}</h3>
            <dl className="mt-5 space-y-5">
              {pay.changes.map((c) => (
                <div key={c.label}>
                  <dt className="font-bold text-foreground">{c.label}</dt>
                  <dd className="mt-0.5 text-sm text-muted-foreground">{c.body}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 border-t border-dashed border-border pt-6">
              <h3 className="section-label">{pay.referralTitle}</h3>
              <p className="mt-3 text-lg leading-snug text-foreground">
                {pay.referral}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
