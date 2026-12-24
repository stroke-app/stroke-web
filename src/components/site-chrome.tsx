import { SiGithub } from "@icons-pack/react-simple-icons";
import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRightIcon,
  DownloadIcon,
  StarIcon,
  ChevronDownIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { FRAME, GUTTER, siteButton } from "#/components/page";
import { SponsorButton } from "#/components/sponsor-goal";
import { SponsorLogos } from "#/components/sponsor-logos";
import { StrokeIcon } from "#/components/stroke-icon";
import { useTheme } from "#/components/theme-provider";
import { useAuth } from "#/lib/auth/hooks";
import { REPO_URL } from "#/lib/seo";
import { cn } from "#/lib/utils";

export { REPO_URL };

/** The one-line description of Stroke used in the footer and page metadata. */
export const TAGLINE =
  "Stroke is a native database client for engineers and analysts. Query, browse, and edit every database you run, in one fast app.";

type MenuLink = { label: string; body: string } & (
  | { to: React.ComponentProps<typeof Link>["to"]; href?: never }
  | { href: string; to?: never }
);

const PRODUCT: MenuLink[] = [
  { label: "Features", body: "What the desktop app does", to: "/features" },
  { label: "Databases", body: "What Stroke does with each one", to: "/databases" },
  { label: "Web studio", body: "Your database in the browser", to: "/studio" },
  { label: "SDK", body: "The studio in your own backend", to: "/sdk" },
  { label: "MCP", body: "Your database in Claude and Cursor", to: "/docs/mcp" },
  { label: "Themes", body: "Themes people made for the app", to: "/themes" },
];

const RESOURCES: MenuLink[] = [
  { label: "Documentation", body: "Install, connect, get going", to: "/docs" },
  { label: "SDK docs", body: "Add the studio to your backend", to: "/docs/sdk" },
  { label: "Changelog", body: "What changed in each release", to: "/changelog" },
  { label: "Roadmap", body: "What I'm building next", to: "/roadmap" },
  { label: "Compare", body: "Next to TablePlus and DBeaver", to: "/compare" },
  { label: "Blog", body: "Releases and guides", to: "/blog" },
  { label: "Security", body: "Where your data goes", to: "/security" },
  { label: "GitHub", body: "Source code and issues", href: REPO_URL },
];

const THEMES = [
  { id: "system", label: "System theme", Icon: MonitorIcon },
  { id: "light", label: "Light theme", Icon: SunIcon },
  { id: "dark", label: "Dark theme", Icon: MoonIcon },
] as const;

/** Three-way theme switch, the selected one raised. */
function ThemeSwitch({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "flex items-center rounded-full p-0.5 shadow-[0_0_0_1px_var(--border)_inset]",
        className,
      )}
    >
      {THEMES.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={theme === id}
          aria-label={label}
          title={label}
          onClick={() => setTheme(id)}
          className={cn(
            "flex size-7 items-center justify-center rounded-full transition-colors duration-150",
            theme === id
              ? "bg-ink/[0.1] text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-3.5" strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}

/**
 * The logo goes home; already home, it goes to the top. A link to the page
 * you are on does nothing by itself, so a click on the logo at the bottom of
 * the home page left you there.
 */
function toTopOnHome(e: React.MouseEvent<HTMLAnchorElement>) {
  if (window.location.pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
    return;
  e.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  if (window.location.hash) history.replaceState(null, "", "/");
}

/** One button that flips light and dark, for the top strip. */
function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    // The resolved theme lives on <html>; read it after the provider applies it.
    const read = () => setDark(document.documentElement.classList.contains("dark"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, [theme]);
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
    >
      {dark ? (
        <SunIcon className="size-3.5" strokeWidth={1.9} />
      ) : (
        <MoonIcon className="size-3.5" strokeWidth={1.9} />
      )}
    </button>
  );
}

/** GitHub stars, cached for an hour; the count hides until it loads. */
function useStars() {
  return useQuery({
    queryKey: ["github", "stars"],
    queryFn: async () => {
      const res = await fetch("https://api.github.com/repos/stroke-app/stroke");
      if (!res.ok) throw new Error(String(res.status));
      return ((await res.json()) as { stargazers_count?: number }).stargazers_count ?? null;
    },
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
}

function formatStars(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : String(n);
}

function MenuItem({ item, onPick }: { item: MenuLink; onPick: () => void }) {
  const inner = (
    <>
      <span className="block text-[15px] font-medium text-foreground">{item.label}</span>
      <span className="mt-0.5 block text-[13.5px] leading-snug text-muted-foreground">
        {item.body}
      </span>
    </>
  );
  const cls =
    "block rounded-lg px-3 py-2 transition-colors duration-150 hover:bg-ink/[0.05] focus-visible:bg-ink/[0.05] focus-visible:outline-none";
  return item.href ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls} onClick={onPick}>
      {inner}
    </a>
  ) : (
    <Link to={item.to} className={cls} onClick={onPick}>
      {inner}
    </Link>
  );
}

const MENUS = [
  { id: "product", label: "Product", items: PRODUCT },
  { id: "resources", label: "Resources", items: RESOURCES },
] as const;
type MenuId = (typeof MENUS)[number]["id"];

export function SiteHeader() {
  const { user } = useAuth();
  const { data: stars } = useStars();
  const [menu, setMenu] = useState<MenuId | null>(null);
  const [mobile, setMobile] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelId = useId();
  const path = useRouterState({ select: (s) => s.location.pathname });
  // Transparent over the page's top, a solid bar once it scrolls.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Any navigation closes the menus.
  useEffect(() => {
    setMenu(null);
    setMobile(false);
  }, [path]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const open = (id: MenuId) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(id);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenu(null), 120);
  };

  return (
    <>
      {/* The thin strip over the bar, as Apple-style sites carry: news on the
        left, GitHub and the theme on the right. It scrolls away. */}
      <div className="relative z-50 border-b border-border bg-[var(--band)]">
        <div
          className={cn(FRAME, GUTTER, "flex h-9 items-center justify-between gap-4 text-[12.5px]")}
        >
          <Link
            to="/changelog"
            className="group flex min-w-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="size-1.5 shrink-0 rounded-full bg-[var(--amber)]" aria-hidden="true" />
            <span className="truncate">See what's new in Stroke</span>
            <ArrowUpRightIcon className="size-3 shrink-0 opacity-60 transition-transform duration-150 group-hover:translate-x-px group-hover:-translate-y-px" />
          </Link>
          <div className="flex items-center gap-3">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                stars && stars >= 1000 ? `Stroke on GitHub, ${stars} stars` : "Stroke on GitHub"
              }
              className="hidden items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              <SiGithub className="size-3.5" />
              GitHub
              {stars && stars >= 1000 ? (
                <span className="flex items-center gap-1 font-medium text-foreground tabular-nums">
                  <StarIcon className="size-3 fill-[var(--amber)] text-[var(--amber)]" />
                  {formatStars(stars)}
                </span>
              ) : null}
            </a>
            <ThemeToggle />
          </div>
        </div>
      </div>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-200",
          scrolled || menu || mobile
            ? "border-border bg-background/80 backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent bg-background",
        )}
        onMouseLeave={scheduleClose}
      >
        <div className={cn(FRAME, GUTTER, "flex h-[60px] items-center gap-6")}>
          <Link
            to="/"
            aria-label="Stroke home"
            onClick={toTopOnHome}
            className="flex shrink-0 items-center gap-2.5"
          >
            <StrokeIcon className="size-[26px]" />
            <span className="text-[21px] font-semibold tracking-[-0.03em]">Stroke</span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Main">
            {MENUS.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-expanded={menu === m.id}
                aria-controls={panelId}
                onMouseEnter={() => open(m.id)}
                onClick={() => setMenu(menu === m.id ? null : m.id)}
                className={cn(
                  "flex h-9 items-center gap-1 rounded-full px-3 text-[15px] transition-colors duration-150",
                  menu === m.id ? "text-foreground" : "text-soft hover:text-foreground",
                )}
              >
                {m.label}
                <ChevronDownIcon
                  className={cn(
                    "size-3.5 opacity-60 transition-transform duration-200",
                    menu === m.id && "rotate-180",
                  )}
                  strokeWidth={2}
                />
              </button>
            ))}
            <Link
              to="/pricing"
              onMouseEnter={scheduleClose}
              className="flex h-9 items-center rounded-full px-3 text-[15px] transition-colors duration-150"
              activeProps={{ className: "text-foreground" }}
              inactiveProps={{ className: "text-soft hover:text-foreground" }}
            >
              Pricing
            </Link>
            <Link
              to={user ? "/app" : "/login"}
              onMouseEnter={scheduleClose}
              className="flex h-9 items-center rounded-full px-3 text-[15px] text-soft transition-colors duration-150 hover:text-foreground"
            >
              {user ? "Dashboard" : "Sign in"}
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-1.5 md:ml-2">
            <Link to="/download" className={cn(siteButton({ size: "md" }), "h-10 px-5")}>
              <DownloadIcon className="size-4" strokeWidth={2.2} />
              Download
            </Link>
            <button
              type="button"
              onClick={() => setMobile((v) => !v)}
              aria-expanded={mobile}
              aria-controls="mobile-nav"
              aria-label={mobile ? "Close menu" : "Open menu"}
              className={cn(
                siteButton({ variant: "ghost", size: "sm" }),
                "size-10 px-0 text-foreground md:hidden",
              )}
            >
              {mobile ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mega menu: one panel under the bar, its content swapped per menu.
          Mounted only while open, so nothing invisible sits over the page,
          one width for every menu so switching never jumps, and no backdrop
          blur: the panel is opaque, and blurring the page under it made each
          switch repaint the whole viewport. */}
        {menu && (
          <div
            id={panelId}
            onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
            className="absolute inset-x-0 top-full hidden pt-2 md:block"
          >
            <div className={cn(FRAME, "flex justify-end px-4 lg:px-10")}>
              <div className="w-full max-w-[34rem] animate-in rounded-2xl bg-popover shadow-[var(--shadow-float)] duration-200 fade-in-0 slide-in-from-top-1">
                <ul className="grid grid-cols-2 gap-x-1 gap-y-0.5 p-2">
                  {MENUS.find((m) => m.id === menu)!.items.map((item) => (
                    <li key={item.label}>
                      <MenuItem item={item} onPick={() => setMenu(null)} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {mobile && (
          <nav
            id="mobile-nav"
            aria-label="Main"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background px-6 pt-4 pb-8 md:hidden"
          >
            {MENUS.map((group) => (
              <div key={group.id} className="-mx-3 mb-6">
                <p className="mb-2 px-3 text-[13px] text-faint">{group.label}</p>
                {group.items.map((item) => (
                  <MenuItem key={item.label} item={item} onPick={() => setMobile(false)} />
                ))}
              </div>
            ))}
            <div className="flex flex-col gap-2 border-t border-border pt-6">
              <Link to="/pricing" className={siteButton({ variant: "secondary" })}>
                Pricing
              </Link>
              <Link to={user ? "/app" : "/login"} className={siteButton({ variant: "secondary" })}>
                {user ? "Dashboard" : "Sign in"}
              </Link>
              <ThemeSwitch className="mt-2 self-start" />
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

const FOOTER_LINK =
  "text-muted-foreground transition-colors duration-150 hover:text-foreground hover:underline hover:underline-offset-4";

type FooterLink = { label: string } & (
  | { to: React.ComponentProps<typeof Link>["to"]; params?: Record<string, string>; href?: never }
  | { href: string; to?: never; params?: never }
);

const FOOTER: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", to: "/features" },
      { label: "Databases", to: "/databases" },
      { label: "Web studio", to: "/studio" },
      { label: "SDK", to: "/sdk" },
      { label: "MCP", to: "/docs/mcp" },
      { label: "Themes", to: "/themes" },
      { label: "Pricing", to: "/pricing" },
    ],
  },
  {
    title: "Download",
    links: [
      { label: "macOS", to: "/download/$os", params: { os: "macos" } },
      { label: "Windows", to: "/download/$os", params: { os: "windows" } },
      { label: "Linux", to: "/download/$os", params: { os: "linux" } },
      { label: "All downloads", to: "/download" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", to: "/docs" },
      { label: "SDK docs", to: "/docs/sdk" },
      { label: "Changelog", to: "/changelog" },
      { label: "Roadmap", to: "/roadmap" },
      { label: "Blog", to: "/blog" },
      { label: "Compare", to: "/compare" },
      { label: "Sponsor", to: "/sponsors" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "GitHub", href: REPO_URL },
      { label: "Report an issue", href: `${REPO_URL}/issues` },
      { label: "Security", to: "/security" },
      { label: "Terms", to: "/terms" },
      { label: "Privacy", to: "/privacy" },
      { label: "Legal", to: "/legal" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer>
      <SponsorLogos />

      <div className={cn(FRAME, GUTTER, "flex flex-col items-center pb-28 text-center md:pb-36")}>
        <p className="text-[2rem] leading-[1.1] font-semibold tracking-[-0.04em] text-balance md:text-[2.75rem]">
          Try it on one of your databases
        </p>
        <p className="mt-4 text-[17px] text-muted-foreground">
          Free and open source, for macOS, Windows and Linux.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/download" className={siteButton({ size: "lg" })}>
            <DownloadIcon className="size-[18px]" strokeWidth={2.2} />
            Download Stroke
          </Link>
          <SponsorButton variant="secondary" label="Sponsor" />
        </div>
      </div>

      <div className="border-t border-border bg-[var(--band)]">
        <div
          className={cn(
            FRAME,
            GUTTER,
            "grid grid-cols-2 gap-x-6 gap-y-10 pt-12 pb-10 sm:grid-cols-4 md:grid-cols-[1.6fr_repeat(4,1fr)]",
          )}
        >
          <div className="col-span-2 sm:col-span-4 md:col-span-1">
            <Link
              to="/"
              aria-label="Stroke home"
              onClick={toTopOnHome}
              className="inline-flex items-center gap-2.5"
            >
              <StrokeIcon className="size-[22px]" />
              <span className="text-[17px] font-semibold tracking-[-0.03em]">Stroke</span>
            </Link>
            <p className="mt-3 max-w-[17rem] text-[13px] leading-relaxed text-muted-foreground">
              A native database client for every database you run. Made by one developer, in the
              open.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Stroke on GitHub"
                className="flex size-8 items-center justify-center rounded-full bg-background text-muted-foreground transition-colors hover:text-foreground"
              >
                <SiGithub className="size-3.5" />
              </a>
              <a
                href="mailto:support@stroke.click"
                aria-label="Email support"
                className="flex h-8 items-center rounded-full bg-background px-3 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
              >
                support@stroke.click
              </a>
            </div>
          </div>
          {FOOTER.map((col) => (
            <div key={col.title}>
              <p className="text-[12px] font-semibold text-foreground">{col.title}</p>
              <ul className="mt-3 space-y-2 text-[12.5px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.href ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={FOOTER_LINK}
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link to={l.to} params={l.params as never} className={FOOTER_LINK}>
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          className={cn(
            FRAME,
            GUTTER,
            "flex flex-wrap items-center justify-between gap-4 border-t border-border py-5 text-[12px] text-faint",
          )}
        >
          <span>© {new Date().getFullYear()} Stroke. Your credentials stay on your computer.</span>
          <ThemeSwitch className="inline-flex bg-background" />
        </div>
      </div>
    </footer>
  );
}
