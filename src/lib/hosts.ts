/**
 * Pages with an address of their own: sdk.stroke.click is /sdk, and so on. One
 * Worker answers them all. Only that page lives there: every other link goes
 * back to stroke.click, which is also what search engines are told to keep
 * (the canonical link).
 */
export const MAIN_HOST = "stroke.click";

const PAGES: Record<string, string> = {
  "sdk.stroke.click": "/sdk",
  "studio.stroke.click": "/studio",
  "themes.stroke.click": "/themes",
  "skill.stroke.click": "/skill",
};

/** The page a host stands for, or undefined on the main site. */
export const pageOf = (hostname: string): string | undefined =>
  Object.hasOwn(PAGES, hostname) ? PAGES[hostname] : undefined;

const HOSTS = new Map(Object.entries(PAGES).map(([host, page]) => [page, host]));

/** A page's own address, or null when it has none. Local builds keep their links local. */
export function addressOf(path: string): string | null {
  const host = import.meta.env.PROD ? HOSTS.get(path) : undefined;
  return host ? `https://${host}/` : null;
}

/**
 * Whether this host's front page is the home page. On sdk.stroke.click "/" is
 * the SDK's page, and home is on stroke.click.
 */
export const isHome = ({ hostname, pathname }: Location): boolean =>
  pathname === "/" && !pageOf(hostname);

/** The home page, for a plain link outside the router. */
export const homeOf = ({ hostname }: Location): string =>
  pageOf(hostname) ? `https://${MAIN_HOST}/` : "/";

/** What the address bar says, as the route it means. */
export function toRoute({ url }: { url: URL }) {
  const page = pageOf(url.hostname);
  if (page && url.pathname === "/") url.pathname = page;
  return url;
}

/** A route, as the address it has seen from this host. */
export function toAddress({ url }: { url: URL }) {
  const page = pageOf(url.hostname);
  if (!page) return url;
  if (url.pathname === page) url.pathname = "/";
  else url.hostname = MAIN_HOST;
  return url;
}

/** Where a page asked for on a short host really lives, or null when it is that host's own. */
export function movedTo(request: Request): string | null {
  const url = new URL(request.url);
  // Only its front page comes here (wrangler.toml). The rest of that host is an MCP server.
  if (url.hostname === "mcp.stroke.click") return `https://${MAIN_HOST}/docs/mcp`;
  const page = pageOf(url.hostname);
  if (!page || url.pathname === "/") return null;
  // Files, calls and what agents read are answered here too. Only pages move.
  if (request.method !== "GET" || !request.headers.get("accept")?.includes("text/html"))
    return null;
  if (/^\/(api|_serverFn|ingest)\//.test(url.pathname)) return null;
  if (url.pathname === page) url.pathname = "/";
  else url.hostname = MAIN_HOST;
  return url.href;
}
