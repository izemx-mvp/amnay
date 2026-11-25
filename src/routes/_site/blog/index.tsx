import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/blocks/CtaBand";
import { PageHero } from "@/components/blocks/PageHero";
import { AppLink } from "@/components/shared/AppLink";
import { GuideStop } from "@/components/layout/GuideBot";
import {
  GrowBar,
  SheetPile,
  Stamp,
  Tilt,
} from "@/components/sections/blog/BlogFx";
import { EmptyState } from "@/components/shared/Mascot";
import { articleCopy, blogPage, posts, type Post } from "@/content/blog";
import { routes } from "@/content/navigation";
import { fill, frDate } from "@/lib/format";

export const Route = createFileRoute("/_site/blog/")({
  head: () => ({ meta: [{ title: `${blogPage.label} — Amnay` }] }),
  component: BlogIndex,
});

const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));

function BlogIndex() {
  const featured = sorted.find((p) => p.featured) ?? sorted[0];
  const rest = sorted.filter((p) => p !== featured);
  return (
    <>
      <PageHero
        {...blogPage}
        className="pb-12 lg:pb-16"
        aside={
          featured && (
            <SheetPile
              front={{
                object: featured.brief.object,
                verdict: articleCopy.verdicts[featured.brief.verdict],
                tag: articleCopy.briefTitle,
              }}
            />
          )
        }
      />
      <GuideStop id="b-articles">
        <section className="relative pb-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
            {featured ? (
              <Featured post={featured} />
            ) : (
              <EmptyState pose="sleep" text={blogPage.empty} />
            )}
            {rest.length > 0 && (
              <>
                <h2 className="section-label mt-20">{blogPage.allLabel}</h2>
                <ul className="mt-4 border-t border-border">
                  {rest.map((p) => (
                    <li key={p.slug}>
                      <AppLink
                        href={`${routes.blog}/${p.slug}`}
                        className="group grid gap-2 border-b border-border py-6 md:grid-cols-[160px_1fr_auto] md:items-baseline md:gap-8"
                      >
                        <span className="text-xs text-muted-foreground">
                          {frDate(p.date)}
                        </span>
                        <span>
                          <span className="block text-xl font-bold text-foreground transition-colors group-hover:text-primary">
                            {p.title}
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {p.excerpt}
                          </span>
                        </span>
                        <span className="text-xs text-accent-ink">
                          {p.sector}
                        </span>
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      </GuideStop>
      <GuideStop id="b-cta">
        <CtaBand
          title={articleCopy.ctaTitle}
          note={articleCopy.ctaBody}
          surface="blog_final"
        />
      </GuideStop>
    </>
  );
}

/** Featured post: big split with a miniature of its tender sheet. */
function Featured({ post }: { post: Post }) {
  const b = post.brief;
  return (
    <AppLink
      href={`${routes.blog}/${post.slug}`}
      className="group border-light relative grid overflow-hidden rounded-xl bg-secondary lg:grid-cols-12"
    >
      <div className="relative p-7 sm:p-10 lg:col-span-7">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-primary px-2.5 py-1 text-xs text-primary-foreground uppercase">
            {blogPage.featuredLabel}
          </span>
          {post.sample && (
            <span className="rounded-full border border-warning/50 px-2.5 py-1 text-xs text-warning">
              {articleCopy.sampleBanner}
            </span>
          )}
        </div>
        <h2 className="mt-6 h2-display text-foreground transition-colors group-hover:text-primary">
          {post.title}
        </h2>
        <p className="mt-4 max-w-xl text-muted-foreground">{post.excerpt}</p>
        <p className="mt-8 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{frDate(post.date)}</span>
          <span>{fill(blogPage.minutes, { n: post.readingMinutes })}</span>
          <span className="text-accent-ink">{post.sector}</span>
        </p>
        <span className="mt-8 inline-flex items-center gap-2 text-xs tracking-[0.12em] text-accent-ink uppercase">
          {blogPage.readLabel}
          <ArrowUpRight
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </span>
      </div>
      <div className="relative border-t border-border p-7 sm:p-10 lg:col-span-5 lg:border-t-0 lg:border-s">
        <Tilt>
          <div className="relative rotate-1 rounded-xl border border-border bg-card p-5 shadow-elevated transition-transform duration-500 group-hover:rotate-0">
            <p className="text-xs text-muted-foreground uppercase">
              {articleCopy.briefTitle}
            </p>
            <p className="mt-2 text-sm font-bold text-foreground">{b.object}</p>
            <ul className="mt-4 space-y-2">
              {b.criteria.map((c, i) => (
                <li key={c.label} className="text-xs">
                  <span className="flex items-center justify-between">
                    <span className="text-muted-foreground">{c.label}</span>
                    <span className="text-foreground">{c.weight}</span>
                  </span>
                  <GrowBar
                    width={c.weight.replace(/\s/g, "")}
                    delay={0.2 + i * 0.1}
                  />
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted-foreground uppercase">
                {articleCopy.verdictTitle}
              </span>
              <Stamp tone={b.verdict === "go" ? "go" : "nogo"}>
                {articleCopy.verdicts[b.verdict]}
              </Stamp>
            </div>
          </div>
        </Tilt>
      </div>
    </AppLink>
  );
}
