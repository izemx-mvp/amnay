import { useEffect, useState, type MouseEvent as ReactMouseEvent } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import * as Nav from "@radix-ui/react-navigation-menu";
import { useRouterState } from "@tanstack/react-router";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Sparkles, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { DemoCta, TrialCta } from "@/components/fx/Cta";
import { AppLink } from "@/components/shared/AppLink";
import { cta, header } from "@/content/common";
import { mainNav, routes, type MenuEntry, type NavItem } from "@/content/navigation";
import { cn } from "@/lib/utils";
import { mascotsOnLight } from "@/config/images";
import { founders } from "@/config/site";
import { MiniVisual } from "./MiniVisual";

/* TODO: move to src/content/common.ts (and read places left from site.ts) */
const announcement = {
  label: "Offre Fondateurs",
  text: "-30 % sur l'annuel pour les 50 premiers clients",
  cta: "En profiter",
  href: "/offre-fondateurs",
  storageKey: "amnay_announce_closed",
};

const MASCOT_MASK = {
  maskImage: "radial-gradient(circle at center, #000 52%, transparent 72%)",
  WebkitMaskImage: "radial-gradient(circle at center, #000 52%, transparent 72%)",
} as const;

const pathOf = (href: string) => href.split(/[?#]/)[0] ?? href;

function usePathname() {
  return useRouterState({ select: (s) => s.location.pathname });
}

function isActive(item: NavItem, pathname: string) {
  return item.kind === "link"
    ? pathOf(item.href) === pathname
    : item.entries.some((e) => pathOf(e.href) === pathname);
}

function readClosed() {
  try {
    return sessionStorage.getItem(announcement.storageKey) === "1";
  } catch {
    return false;
  }
}

/** Floating mascot (respects reduced motion). Hidden on light surfaces until new art: see config/images.ts. */
function Mascot({ src, className }: { src: string; className?: string }) {
  const reduce = useReducedMotion();
  if (!mascotsOnLight) return null;
  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden
      width={160}
      height={160}
      loading="lazy"
      decoding="async"
      style={MASCOT_MASK}
      className={cn("pointer-events-none select-none", className)}
      {...(reduce
        ? {}
        : {
            animate: { y: [0, -6, 0] },
            transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const },
          })}
    />
  );
}

/** Site header: ivory glass bar (transparent and dark-scoped over the home hero),
 *  sliding hover pill, mega-menus, full-screen mobile menu. */
export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [barClosed, setBarClosed] = useState(true);
  const pathname = usePathname();
  const reduce = useReducedMotion();

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    if (open) return;
    const diff = y - prev;
    if (diff > 6 && y > 320) setHidden(true);
    else if (diff < -6) setHidden(false);
  });

  // Read the announcement state on the client only.
  useEffect(() => setBarClosed(readClosed()), []);

  // Close the mobile menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  // Lock scroll + close with Escape while the full-screen menu is open.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const closeBar = () => {
    setBarClosed(true);
    try {
      sessionStorage.setItem(announcement.storageKey, "1");
    } catch {
      /* ignore */
    }
  };

  const showBar = !barClosed && !scrolled && !open;
  const island = scrolled && !open;
  // The home hero is a dark section: until the page scrolls, the bar sits on it
  // transparent, with the dark-surface logo and tokens. Everywhere else: ivory glass.
  const overDark = pathname === routes.home && !scrolled && !open;

  return (
    <motion.header
      className={cn("fixed inset-x-0 top-0 z-50", overDark && "theme-dark bg-transparent")}
      animate={{ y: hidden && !open ? "-100%" : "0%" }}
      transition={reduce ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <AnimatePresence initial={false}>
        {showBar && <AnnouncementBar onClose={closeBar} />}
      </AnimatePresence>

      {/* Scrolled: the bar detaches into a floating island. */}
      <div className={cn("transition-[padding] duration-500", island && "px-3 pt-2 sm:px-4")}>
        <div
          className={cn(
            "relative mx-auto border transition-[max-width,border-radius,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            overDark
              ? "border-transparent bg-transparent"
              : island
                ? "max-w-6xl rounded-2xl border-border bg-background/90 shadow-elevated backdrop-blur-xl backdrop-saturate-150"
                : "glass max-w-[100rem] rounded-none border-x-transparent border-t-transparent border-b-border",
          )}
        >
          <div
            className={cn(
              "mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 transition-[height] duration-300 sm:px-6",
              island ? "h-14" : "h-16",
            )}
          >
            <AppLink
              href={routes.home}
              className="group flex shrink-0 items-center"
              aria-label={header.homeLabel}
            >
              <motion.span
                className="inline-flex"
                whileHover={reduce ? {} : { rotate: -3, scale: 1.04 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
              >
                <Logo theme={overDark ? "dark" : "light"} priority height={36} className="-ms-[7px]" />
              </motion.span>
            </AppLink>

            <DesktopNav pathname={pathname} />

            <div className="hidden shrink-0 items-center gap-2 lg:flex">
              <DemoCta size="sm" surface="header" className="border-transparent">
                {cta.demo}
              </DemoCta>
              <TrialCta size="sm" surface="header">
                {cta.trial}
              </TrialCta>
            </div>

            <button
              type="button"
              className="relative inline-flex size-11 items-center justify-center rounded-lg border border-border-strong text-foreground transition-colors hover:bg-foreground/[0.05] lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? header.closeMenu : header.openMenu}
              onClick={() => setOpen((v) => !v)}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? "x" : "menu"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {open ? <X className="size-5" /> : <Menu className="size-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>

          {/* Scroll progress */}
          <motion.div
            aria-hidden
            style={{ scaleX: progress }}
            className={cn(
              "absolute -bottom-px h-0.5 origin-left rounded-full bg-primary transition-[opacity,left,right] duration-500",
              scrolled ? "opacity-100" : "opacity-0",
              island ? "inset-x-5" : "inset-x-0",
            )}
          />
        </div>
      </div>

      <AnimatePresence>
        {open && <MobileMenu pathname={pathname} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </motion.header>
  );
}

/* ─────────────────────────── announcement ─────────────────────────── */

function AnnouncementBar({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="relative overflow-hidden bg-primary text-primary-foreground"
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        initial={{ left: "-35%" }}
        animate={{ left: "110%" }}
        transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 3.5, ease: "easeInOut" }}
      />
      <div className="type-meta mx-auto flex h-10 w-full max-w-7xl items-center justify-center gap-3 px-12 sm:text-sm">
        <span className="hidden items-center gap-1.5 rounded-md border border-current/40 px-2 py-0.5 text-xs font-bold tracking-[0.06em] uppercase sm:inline-flex">
          <Sparkles className="size-3" aria-hidden />
          {announcement.label}
        </span>
        <span className="truncate">{announcement.text}</span>
        <span className="hidden shrink-0 items-center gap-1.5 md:inline-flex">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-white/70" />
            <span className="relative size-2 rounded-full bg-white" />
          </span>
          {founders.placesLeft}/{founders.placesTotal} places
        </span>
        <AppLink
          href={announcement.href}
          className="group inline-flex shrink-0 items-center gap-1 font-bold underline underline-offset-4"
        >
          {announcement.cta}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </AppLink>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fermer l'annonce"
        className="absolute end-1 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-lg hover:bg-black/10"
      >
        <X className="size-3.5" />
      </button>
    </motion.div>
  );
}

/* ─────────────────────────── desktop ─────────────────────────── */

function DesktopNav({ pathname }: { pathname: string }) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <Nav.Root
      className="relative hidden flex-1 justify-center lg:flex"
      aria-label={header.mainNavLabel}
      delayDuration={80}
    >
      <Nav.List className="flex items-center gap-0.5" onMouseLeave={() => setHovered(null)}>
        {mainNav.map((item) => {
          const active = isActive(item, pathname);
          const base = cn(
            "type-label relative isolate inline-flex h-11 items-center gap-1 rounded-lg px-3.5 transition-colors hover:text-foreground data-[state=open]:text-foreground",
            active ? "text-foreground" : "text-muted-foreground",
          );
          const pill = hovered === item.label && (
            <motion.span
              layoutId="nav-hover-pill"
              aria-hidden
              className="absolute inset-0 -z-10 rounded-lg bg-foreground/[0.06]"
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            />
          );
          const dot = active && (
            <span
              aria-hidden
              className="absolute bottom-1 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-primary"
            />
          );

          if (item.kind === "link") {
            return (
              <Nav.Item key={item.label} onMouseEnter={() => setHovered(item.label)}>
                <Nav.Link asChild active={active}>
                  <AppLink
                    href={item.href}
                    className={base}
                    aria-current={active ? "page" : undefined}
                  >
                    {pill}
                    {item.label}
                    {dot}
                  </AppLink>
                </Nav.Link>
              </Nav.Item>
            );
          }
          return (
            <Nav.Item key={item.label} onMouseEnter={() => setHovered(item.label)}>
              <Nav.Trigger className={cn(base, "group")}>
                {pill}
                {item.label}
                <ChevronDown
                  className="size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180"
                  aria-hidden
                />
                {dot}
              </Nav.Trigger>
              <Nav.Content className="data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out">
                <MegaPanel item={item} pathname={pathname} />
              </Nav.Content>
            </Nav.Item>
          );
        })}
      </Nav.List>

      {/* box-content on the viewport: its width var is the panel width, so with
          border-box the 1px border ate 2px per menu switch (the panel shrank
          every time). w-max + shrink-0 also stop the flex wrapper from
          squeezing it to the space left under the nav. */}
      <div className="theme-light absolute top-full left-1/2 flex w-max -translate-x-1/2 justify-center pt-3">
        <Nav.Viewport className="relative h-[var(--radix-navigation-menu-viewport-height)] w-[var(--radix-navigation-menu-viewport-width)] shrink-0 box-content origin-top overflow-hidden rounded-xl border border-border bg-popover shadow-elevated transition-[width,height] duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95" />
      </div>
    </Nav.Root>
  );
}

function MegaPanel({
  item,
  pathname,
}: {
  item: Extract<NavItem, { kind: "menu" }>;
  pathname: string;
}) {
  /* A soft light follows the cursor across the panel. */
  const onMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div className="group/panel relative w-[680px] shrink-0" onMouseMove={onMove}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover/panel:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(44,86, 151,0.09), transparent 70%)",
        }}
      />
      <div className="grid grid-cols-[200px_1fr]">
        <div className="section-sable relative flex flex-col overflow-hidden border-e border-border p-5">
          <p className="section-label relative">{item.label}</p>
          <p className="relative mt-3 text-base leading-6 font-bold text-foreground">
            {item.intro}
          </p>
          <Mascot
            src="/images/bot/bot-salut.webp"
            className="relative -me-3 -mb-6 mt-auto size-28 self-end"
          />
        </div>
        <ul className="p-2">
          {item.entries.map((entry, i) => (
            <motion.li
              key={entry.href}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * i, duration: 0.2 }}
            >
              <MegaEntry entry={entry} active={pathOf(entry.href) === pathname} />
            </motion.li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-3">
        <p className="type-meta text-muted-foreground">
          <span className="font-bold text-foreground">14 jours d'essai</span> · 150 crédits
          offerts · sans carte bancaire
        </p>
        <TrialCta size="sm" surface="header">
          {cta.trial}
        </TrialCta>
      </div>
    </div>
  );
}

function MegaEntry({ entry, active }: { entry: MenuEntry; active: boolean }) {
  return (
    <Nav.Link asChild active={active}>
      <AppLink
        href={entry.href}
        className={cn(
          "group flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-secondary/60 focus-visible:bg-secondary/60",
          active && "bg-secondary",
        )}
      >
        <span className="inline-flex transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-3 group-hover:scale-105 [perspective:600px]">
          <MiniVisual visual={entry.visual} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="type-label flex items-center gap-2 text-foreground">
            {entry.label}
            {active && <span className="size-1.5 rounded-full bg-primary" aria-hidden />}
          </span>
          <span className="type-meta mt-0.5 block text-muted-foreground">
            {entry.description}
          </span>
        </span>
        <ArrowRight
          aria-hidden
          className="size-4 shrink-0 -translate-x-1 text-primary opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        />
      </AppLink>
    </Nav.Link>
  );
}

/* ─────────────────────────── mobile ─────────────────────────── */

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const openByDefault = mainNav.find((i) => i.kind === "menu" && isActive(i, pathname))?.label;
  return (
    <motion.div
      id="mobile-menu"
      className="fixed inset-0 top-16 z-40 flex flex-col overflow-hidden bg-background lg:hidden"
      initial={{ clipPath: "circle(0% at calc(100% - 38px) 0px)" }}
      animate={{ clipPath: "circle(150% at calc(100% - 38px) 0px)" }}
      exit={{ clipPath: "circle(0% at calc(100% - 38px) 0px)" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >

      <nav
        className="relative flex-1 overflow-y-auto px-4 pt-4 pb-6"
        aria-label={header.mobileNavLabel}
      >
        <Accordion.Root type="single" collapsible defaultValue={openByDefault}>
          <motion.div variants={listVariants} initial="hidden" animate="show">
            {mainNav.map((item, idx) =>
              item.kind === "link" ? (
                <motion.div key={item.label} variants={itemVariants}>
                  <AppLink
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center justify-between border-b border-border px-2 py-5 text-2xl font-bold",
                      isActive(item, pathname) ? "text-primary" : "text-foreground",
                    )}
                  >
                    <span>
                      <span className="me-3 align-middle text-xs font-normal tabular-nums text-accent-ink">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                      {item.label}
                    </span>
                    <ArrowRight className="size-5 text-muted-foreground" aria-hidden />
                  </AppLink>
                </motion.div>
              ) : (
                <motion.div key={item.label} variants={itemVariants}>
                  <Accordion.Item value={item.label} className="border-b border-border">
                    <Accordion.Header>
                      <Accordion.Trigger
                        className={cn(
                          "group flex w-full items-center justify-between px-2 py-5 text-start text-2xl font-bold",
                          isActive(item, pathname) ? "text-primary" : "text-foreground",
                        )}
                      >
                        <span>
                          <span className="me-3 align-middle text-xs font-normal tabular-nums text-accent-ink">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                          {item.label}
                        </span>
                        <ChevronDown
                          className="size-5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
                          aria-hidden
                        />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content className="data-[state=open]:animate-fade-up overflow-hidden">
                      <ul className="space-y-1 pb-4">
                        {item.entries.map((e) => (
                          <li key={e.href}>
                            <AppLink
                              href={e.href}
                              onClick={onClose}
                              className={cn(
                                "group flex min-h-11 items-center gap-3 rounded-lg p-2 transition-colors active:bg-secondary",
                                pathOf(e.href) === pathname && "bg-secondary",
                              )}
                            >
                              <MiniVisual visual={e.visual} className="h-11 w-16" />
                              <span className="min-w-0">
                                <span className="type-label block text-foreground">{e.label}</span>
                                <span className="type-meta block text-muted-foreground">
                                  {e.description}
                                </span>
                              </span>
                            </AppLink>
                          </li>
                        ))}
                      </ul>
                    </Accordion.Content>
                  </Accordion.Item>
                </motion.div>
              ),
            )}
          </motion.div>
        </Accordion.Root>

        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="show"
          className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-card p-4"
        >
          <Mascot src="/images/bot/bot-salut.webp" className="size-16 shrink-0" />
          <p className="text-sm text-muted-foreground">
            <span className="font-bold text-foreground">Votre agent veille pour vous.</span>{" "}
            Première veille en 10 minutes, sans carte bancaire.
          </p>
        </motion.div>
      </nav>

      <div className="relative grid gap-3 border-t border-border bg-background p-4 pb-8">
        <TrialCta size="lg" surface="mobile_menu" block>
          {cta.trial}
        </TrialCta>
        <DemoCta size="lg" surface="mobile_menu" block>
          {cta.demo}
        </DemoCta>
      </div>
    </motion.div>
  );
}