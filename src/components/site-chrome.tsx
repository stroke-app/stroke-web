import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRightIcon,
  DownloadIcon,
  HeartIcon,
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
import { PageLink } from "#/components/page-link";
import { SponsorLogos } from "#/components/sponsor-logos";
import { StrokeIcon } from "#/components/stroke-icon";
import { useTheme } from "#/components/theme-provider";
import { useAuth } from "#/lib/auth/hooks";
import { isHome } from "#/lib/hosts";
import { MOBILE_REPO_URL } from "#/lib/mobile/links";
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
  { label: "Agent skill", body: "Teach your agent to use Stroke", to: "/skill" },
  { label: "Themes", body: "Themes people made for the app", to: "/themes" },
  {
    label: "Mobile app",
    body: "Your databases on your phone. Not released yet",
    href: MOBILE_REPO_URL,
  },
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
      className={cn("flex items-center rounded-full", className)}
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
  if (!isHome(window.location) || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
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

/** One entry of a menu: its name in large type. */
function MenuItem({
  item,
  className,
  onPick,
  onPoint,
}: {
  item: MenuLink;
  className?: string;
  onPick: () => void;
  onPoint?: () => void;
}) {
  const shared = {
    className: cn(
      "block font-semibold tracking-[-0.035em] outline-none focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-[6px]",
      className,
    ),
    onClick: onPick,
    onMouseEnter: onPoint,
    onFocus: onPoint,
  };
  return item.href ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer" {...shared}>
      {item.label}
    </a>
  ) : (
    <PageLink to={item.to} {...shared}>
      {item.label}
    </PageLink>
  );
}

/**
 * An open menu: the bar grows into a sheet across the page. The names are
 * large on the right; what the one under the pointer does is said on the left.
 */
function MenuSheet({ items, onPick }: { items: readonly MenuLink[]; onPick: () => void }) {
  const [at, setAt] = useState<MenuLink | null>(null);
  return (
    <div
      className={cn(
        FRAME,
        GUTTER,
        "grid grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-12 pt-8 pb-12",
      )}
    >
      <p
        aria-live="off"
        className="min-h-[4.5rem] max-w-[17rem] text-[19px] leading-[1.35] tracking-[-0.015em] text-pretty text-muted-foreground"
      >
        {(at ?? items[0]).body}.
      </p>
      <ul
        className="grid auto-cols-fr grid-flow-col gap-x-10"
        style={{ gridTemplateRows: `repeat(${Math.ceil(items.length / 2)}, auto)` }}
      >
        {items.map((item) => (
          <li key={item.label}>
            <MenuItem
              item={item}
              onPick={onPick}
              onPoint={() => setAt(item)}
              className={cn(
                "py-1.5 text-[1.75rem] leading-[1.2] transition-colors duration-150",
                item === (at ?? items[0]) ? "text-foreground" : "text-faint",
              )}
            />
          </li>
        ))}
      </ul>
    </div>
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
      <div className="relative z-50">
        <div
          className={cn(FRAME, GUTTER, "flex h-9 items-center justify-between gap-4 text-[12.5px]")}
        >
          <Link
            to="/changelog"
            className="group flex min-w-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="truncate">See what's new in Stroke</span>
            <ArrowUpRightIcon className="size-3 shrink-0 opacity-60 transition-transform duration-150 group-hover:translate-x-px group-hover:-translate-y-px" />
          </Link>
          <div className="flex items-center gap-3">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <StarIcon className="size-3.5" />
              Star on GitHub
              {stars && stars >= 1000 ? (
                <span className="flex items-center gap-1 font-medium text-foreground tabular-nums">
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
          "sticky top-0 z-40",
          scrolled && !menu && !mobile
            ? "bg-background/80 backdrop-blur-xl backdrop-saturate-150"
            : "bg-background",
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
              rel={user ? undefined : "nofollow"}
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

        {/* Mounted only while open, so nothing invisible sits over the page.
          The page behind steps back under a plain veil, not a blur, which
          would repaint the whole window on every switch. */}
        {menu && (
          <div
            id={panelId}
            onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
            className="absolute inset-x-0 top-full hidden bg-background md:block"
          >
            <MenuSheet
              key={menu}
              items={MENUS.find((m) => m.id === menu)!.items}
              onPick={() => setMenu(null)}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-full h-screen bg-background/80"
            />
          </div>
        )}

        {mobile && (
          <nav
            id="mobile-nav"
            aria-label="Main"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto bg-background px-6 pt-4 pb-8 md:hidden"
          >
            {MENUS.map((group) => (
              <div key={group.id} className="mb-9">
                <p className="mb-2 text-[14px] text-faint">{group.label}</p>
                {group.items.map((item) => (
                  <MenuItem
                    key={item.label}
                    item={item}
                    onPick={() => setMobile(false)}
                    className="py-1.5 text-[1.5rem] leading-[1.2]"
                  />
                ))}
              </div>
            ))}
            <div className="flex flex-col gap-2">
              <Link to="/pricing" className={siteButton({ variant: "secondary" })}>
                Pricing
              </Link>
              <Link
                to={user ? "/app" : "/login"}
                rel={user ? undefined : "nofollow"}
                className={siteButton({ variant: "secondary" })}
              >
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

const engine = (label: string, slug: string): FooterLink => ({
  label,
  to: "/databases/$engine",
  params: { engine: slug },
});
const topic = (label: string, slug: string): FooterLink => ({
  label,
  to: "/features/$slug",
  params: { slug },
});

const FOOTER: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", to: "/features" },
      { label: "Databases", to: "/databases" },
      { label: "Web studio", to: "/studio" },
      { label: "SDK", to: "/sdk" },
      { label: "MCP", to: "/docs/mcp" },
      { label: "Agent skill", to: "/skill" },
      { label: "Themes", to: "/themes" },
      { label: "Pricing", to: "/pricing" },
    ],
  },
  {
    title: "Databases",
    links: [
      engine("MongoDB GUI", "mongodb"),
      engine("PostgreSQL GUI", "postgresql"),
      engine("MySQL GUI", "mysql"),
      engine("MariaDB GUI", "mariadb"),
      engine("SQLite browser", "sqlite"),
      engine("Cloudflare D1", "cloudflare-d1"),
      engine("SQL Server", "sql-server"),
      engine("Redis GUI", "redis"),
    ],
  },
  {
    title: "Uses",
    links: [
      topic("Share a database", "share-a-database"),
      topic("ER diagrams", "er-diagram"),
      topic("AI database client", "ai-database-client"),
      topic("Documentation", "database-documentation"),
      topic("Integrations", "integrations"),
      topic("For teams", "for-teams"),
      {
        label: "Best clients in 2026",
        to: "/blog/$slug",
        params: { slug: "best-database-client-2026" },
      },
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

/** A quiet link beside the button; its icon fills on hover. */
const CLOSING_LINK =
  "group inline-flex items-center gap-2 rounded-sm text-[16px] font-medium text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:fill-transparent [&_svg]:transition-[fill] [&_svg]:duration-150 hover:[&_svg]:fill-current";

export function SiteFooter() {
  return (
    <footer>
      <SponsorLogos />

      {/* The last word on every page: one column on the page's left edge, the
          line and then what to do about it. */}
      <div className={cn(FRAME, GUTTER, "pt-10 pb-24 md:pb-32")}>
        <p className="text-[2.5rem] leading-[1.05] font-semibold tracking-[-0.045em] md:text-[4rem]">
          Open your database.
          <span className="block text-faint">Stroke is free.</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5 pt-9 md:pt-11">
          <Link to="/download" className={siteButton({ size: "lg" })}>
            Download
          </Link>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={CLOSING_LINK}>
            <StarIcon className="size-[17px]" strokeWidth={1.9} />
            Star on GitHub
          </a>
          <Link to="/sponsors" className={CLOSING_LINK}>
            <HeartIcon className="size-[17px]" strokeWidth={1.9} />
            Sponsor
          </Link>
        </div>
      </div>

      <div>
        <div
          className={cn(
            FRAME,
            GUTTER,
            "grid grid-cols-2 gap-x-6 gap-y-10 pt-12 pb-10 sm:grid-cols-3 lg:grid-cols-[1.4fr_repeat(6,1fr)]",
          )}
        >
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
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
            <a
              href="mailto:support@stroke.click"
              className={cn(FOOTER_LINK, "mt-3 inline-block text-[13px]")}
            >
              support@stroke.click
            </a>
          </div>
          {FOOTER.map((col) => (
            <div key={col.title}>
              <p className="text-[13px] font-medium text-foreground">{col.title}</p>
              <ul className="mt-3 space-y-2 text-[13px]">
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
                      <PageLink to={l.to} params={l.params} className={FOOTER_LINK}>
                        {l.label}
                      </PageLink>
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
            "flex flex-wrap items-center justify-between gap-4 py-6 text-[12.5px] text-faint",
          )}
        >
          <span>© {new Date().getFullYear()} Stroke. Your credentials stay on your computer.</span>
          <ThemeSwitch />
        </div>
      </div>
    </footer>
  );
}
