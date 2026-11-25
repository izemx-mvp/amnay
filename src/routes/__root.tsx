import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { site } from "../config/site";
import { NotFound } from "../components/layout/NotFound";
import { SiteLayout } from "../components/layout/SiteLayout";
import { errorPage } from "../content/common";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="h3-card text-foreground">
          {errorPage.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorPage.body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="type-label inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {errorPage.retry}
          </button>
          <a
            href="/"
            className="type-label inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong px-5 py-2 text-foreground transition-colors hover:border-foreground"
          >
            {errorPage.home}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Amnay — Amnay lit les marchés publics pour vous" },
      {
        name: "description",
        content:
          "Amnay télécharge et lit les dossiers d'appels d'offres marocains, vérifie votre éligibilité et rédige votre mémoire technique avec vous.",
      },
      { name: "author", content: "IZEMX" },
      { name: "theme-color", content: "#f3f6fa" },
      { property: "og:title", content: "Amnay — Amnay lit les marchés publics pour vous" },
      {
        property: "og:description",
        content:
          "7 agents IA pour les marchés publics marocains : veille, lecture du dossier, éligibilité, mémoire technique.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_MA" },
      { property: "og:url", content: site.url },
      { property: "og:image", content: `${site.url}${site.ogImage}` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: site.tagline },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${site.url}${site.ogImage}` },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        // Charter v1.0: Noto Sans 400/700 only (Noto Sans Arabic to be added with the AR version).
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/brand/amnay-favicon-16.png", type: "image/png", sizes: "16x16" },
      { rel: "icon", href: "/brand/amnay-favicon-32.png", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/brand/amnay-favicon-48.png", type: "image/png", sizes: "48x48" },
      { rel: "apple-touch-icon", href: "/brand/amnay-mobile-icon-180.png", sizes: "180x180" },
      { rel: "icon", href: "/brand/amnay-mobile-icon-192.png", type: "image/png", sizes: "192x192" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
