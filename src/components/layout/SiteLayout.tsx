import { useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { routes } from "@/content/navigation";
import { scrollToElement } from "@/lib/scroll";
import { captureUtms } from "@/lib/tracking";
import { CookieBanner } from "./CookieBanner";
import { Footer } from "./Footer";
import { GuideBot } from "./GuideBot";
import { Header } from "./Header";
import { LandingHeader } from "./LandingHeader";
import { MobileBottomBar } from "./MobileBottomBar";

type SiteLayoutProps = {
  children: ReactNode;
  /** Ad landing pages: logo + trial CTA only, single-CTA mobile bar. */
  minimal?: boolean;
};

/** Shared chrome of every page: header, footer, cookie banner, mobile CTA bar,
 *  and a subtle page transition keyed on the route. */
export function SiteLayout({ children, minimal = false }: SiteLayoutProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });

  useEffect(() => captureUtms(), []);

  // Links to "/page#section": land on the section reliably. The router's own
  // smooth scroll starts while the new page is still building and gets cut
  // short by the layout shifts (it used to stop halfway).
  useEffect(() => {
    if (!hash) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = decodeURIComponent(hash.replace(/^#/, ""));
    // the page is code-split: wait for the section to exist (up to 3 s)
    let tries = 0;
    const t = setInterval(() => {
      const el = document.getElementById(id);
      if (el || ++tries > 30) {
        clearInterval(t);
        if (el) scrollToElement(el, { instant: reduce });
      }
    }, 100);
    return () => clearInterval(t);
  }, [pathname, hash]);

  return (
    <MotionConfig reducedMotion="user">
      {minimal ? <LandingHeader /> : <Header />}
      <main key={pathname} className="animate-page-in overflow-x-clip pb-20 lg:pb-0">
        {children}
      </main>
      <Footer />
      {/* No trial push on the enterprise page: contact only. */}
      {pathname !== routes.enterprise && <MobileBottomBar trialOnly={minimal} />}
      <CookieBanner />
      {/* the travelling agent; appears on pages that place <GuideStop>s */}
      {!minimal && <GuideBot />}
    </MotionConfig>
  );
}
