import { useRef } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Check } from "lucide-react";
import { DemoCta, TrialCta } from "@/components/fx/Cta";
import { GuideStop } from "@/components/layout/GuideBot";
import {
  GrowBar,
  ReadingProgress,
  Stamp,
  Tilt,
} from "@/components/sections/blog/BlogFx";
import { AppLink } from "@/components/shared/AppLink";
import {
  articleCopy as copy,
  blogPage,
  getPost,
  type Post,
} from "@/content/blog";
import { cta } from "@/content/common";
import { routes } from "@/content/navigation";
import { fill, frDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound({ routeId: "__root__" });
    return { post };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.post.title} — Amnay` }] : [],
  }),
  component: ArticleRoute,
});

function ArticleRoute() {
  const { post } = Route.useLoaderData();
  const ref = useRef<HTMLElement>(null);
  return (
    <article ref={ref} className="relative pt-28 pb-24 lg:pt-36">
      <ReadingProgress target={ref} />
      <div className="relative mx-auto w-full max-w-3xl px-4 sm:px-6">
        <AppLink
          href={routes.blog}
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          {copy.back}
        </AppLink>

        {post.sample && (
          <div
            role="note"
            className="mt-8 rounded-2xl border border-warning/40 bg-warning/10 p-4"
          >
            <p className="text-xs font-bold tracking-wider text-warning">
              {copy.sampleBanner}
            </p>
            <p className="mt-1 text-sm text-foreground">{copy.sampleNote}</p>
          </div>
        )}

        <p className="section-label mt-10">{post.sector}</p>
        <h1 className="mt-4 h1-display text-foreground">{post.title}</h1>
        <p className="mt-5 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
          <time dateTime={post.date}>{frDate(post.date)}</time>
          <span>{fill(blogPage.minutes, { n: post.readingMinutes })}</span>
        </p>

        <div className="mt-10 space-y-5 text-foreground">
          {post.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      <GuideStop id="a-fiche">
        <div className="relative mx-auto mt-14 w-full max-w-5xl px-4 sm:px-6">
          <Tilt max={3}>
            <TenderSheet post={post} />
          </Tilt>
        </div>
      </GuideStop>

      <div className="relative mx-auto mt-14 w-full max-w-3xl px-4 sm:px-6">
        <div className="space-y-5 text-foreground">
          {post.conclusion.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <aside className="border-light relative mt-16 overflow-hidden rounded-3xl p-7 sm:p-10">
          <h2 className="h2-display text-foreground">{copy.ctaTitle}</h2>
          <p className="mt-3 max-w-lg text-muted-foreground">{copy.ctaBody}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <TrialCta surface="article">{cta.trialLong}</TrialCta>
            <DemoCta surface="article" href={copy.ctaDemoHref}>
              {copy.ctaDemo}
            </DemoCta>
          </div>
        </aside>
      </div>
    </article>
  );
}

/** "Fiche AO" block of the weekly-decryption template. */
function TenderSheet({ post }: { post: Post }) {
  const b = post.brief;
  const rows = [
    { k: copy.rows.buyer, v: b.buyer },
    { k: copy.rows.object, v: b.object },
    { k: copy.rows.estimate, v: b.estimate },
    { k: copy.rows.deadline, v: b.deadline },
  ];
  const go = b.verdict === "go";
  return (
    <section
      aria-label={copy.briefTitle}
      className="border-light overflow-hidden rounded-3xl bg-card shadow-elevated"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border bg-secondary px-5 py-3">
        <p className="text-xs tracking-wider text-muted-foreground uppercase">
          {copy.briefTitle}
        </p>
        <Stamp tone={go ? "go" : "nogo"}>{copy.verdicts[b.verdict]}</Stamp>
      </div>
      <dl className="grid border-b border-border sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((r, i) => (
          <div
            key={r.k}
            className={cn(
              "border-border p-5",
              i < rows.length - 1 && "border-b sm:border-b-0",
              i % 2 === 1 && "sm:border-s",
              i < 2 && "sm:border-b lg:border-b-0",
              i > 0 && "lg:border-s",
            )}
          >
            <dt className="text-xs tracking-wider text-muted-foreground uppercase">
              {r.k}
            </dt>
            <dd className="mt-1.5 text-foreground">{r.v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid md:grid-cols-3">
        <div className="border-b border-border p-6 md:border-e md:border-b-0">
          <h3 className="section-label">{copy.criteriaTitle}</h3>
          <ul className="mt-4 space-y-3">
            {b.criteria.map((c, i) => (
              <li key={c.label}>
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{c.label}</span>
                  <span className="text-muted-foreground">{c.weight}</span>
                </div>
                <GrowBar width={c.weight.replace(/\s/g, "")} delay={i * 0.12} />
              </li>
            ))}
          </ul>
        </div>
        <div className="border-b border-border p-6 md:border-e md:border-b-0">
          <h3 className="section-label">{copy.piecesTitle}</h3>
          <ul className="mt-4 space-y-2">
            {b.pieces.map((p) => (
              <li
                key={p}
                className="flex items-start gap-2 text-sm text-foreground"
              >
                <Check
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden
                />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6">
          <h3 className="section-label text-warning">{copy.watchoutsTitle}</h3>
          <ul className="mt-4 space-y-3">
            {b.watchouts.map((w) => (
              <li
                key={w}
                className="flex items-start gap-2 text-sm text-foreground"
              >
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0 text-warning"
                  aria-hidden
                />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div
        className={cn(
          "border-t p-6",
          go
            ? "border-success/30 bg-success/[0.06]"
            : "border-destructive/30 bg-destructive/[0.06]",
        )}
      >
        <h3 className="section-label text-muted-foreground">
          {copy.verdictTitle}
        </h3>
        <p className="mt-2 text-xl leading-snug text-foreground">
          {b.verdictReason}
        </p>
      </div>
    </section>
  );
}
