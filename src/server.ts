import handler from "@tanstack/react-start/server-entry";

import { moveSession } from "#/lib/auth/shared-session";
import { MAIN_HOST, movedTo, pageOf } from "#/lib/hosts";
import { ROOM_RE, StudioRelay } from "#/lib/relay/studio-relay";

export { StudioRelay };

/**
 * Custom Worker entry: TanStack Start serves every request.
 * https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/
 */
/**
 * Pages ask Chromium for the CPU architecture, so the next request says
 * whether a Mac is Apple Silicon or Intel and the download button is right in
 * the server's HTML (lib/platform-hint.ts). The platform itself comes on
 * every request already.
 */
function withResponseHeaders(response: Response, canonicalPage?: string) {
  const isHtml = response.headers.get("content-type")?.includes("text/html");
  const is404 = response.status === 404;
  if (!isHtml && !is404 && !canonicalPage) return response;
  const out = new Response(response.body, response);
  if (isHtml) {
    out.headers.set("Accept-CH", "Sec-CH-UA-Platform, Sec-CH-UA-Arch");
    out.headers.append("Vary", "Sec-CH-UA-Platform, Sec-CH-UA-Arch");
  }
  if (canonicalPage && response.status === 200) {
    out.headers.set("Link", `<https://${MAIN_HOST}${canonicalPage}>; rel="canonical"`);
  }
  if (is404) {
    out.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return out;
}

export default {
  async fetch(
    request: Request,
    env: { STUDIO_RELAY: DurableObjectNamespace },
    ctx: ExecutionContext,
  ) {
    // Shared studio (Labs): /api/relay/<room>/(host|call|status|presence) goes to that
    // room's relay object, before the app router.
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/api\/relay\/([^/]+)\/(host|call|status|presence)$/);
    if (m) {
      if (!ROOM_RE.test(m[1])) return new Response('{"error":"Bad room"}', { status: 400 });
      const stub = env.STUDIO_RELAY.get(env.STUDIO_RELAY.idFromName(m[1]));
      return stub.fetch(request);
    }
    // Subdomain redirects (e.g. mcp.stroke.click -> stroke.click/docs/mcp) use 301
    // permanent redirects so search engines transfer full link equity.
    const moved = movedTo(request);
    if (moved) return Response.redirect(moved, 301);
    // Canonicalize trailing slashes with a 301 permanent redirect (instead of
    // the router's default 307) so link equity consolidates cleanly.
    if (
      (request.method === "GET" || request.method === "HEAD") &&
      url.pathname.length > 1 &&
      url.pathname.endsWith("/") &&
      !url.pathname.startsWith("/api/") &&
      !url.pathname.startsWith("/ingest/") &&
      !url.pathname.startsWith("/_serverFn/")
    ) {
      const target = new URL(request.url);
      target.pathname = url.pathname.replace(/\/+$/, "");
      return Response.redirect(target.toString(), 301);
    }
    const session = moveSession(request);
    const response = await (
      handler.fetch as (r: Request, e: unknown, c: ExecutionContext) => Promise<Response>
    )(session.request, env, ctx);
    const subdomainPage = url.pathname === "/" ? pageOf(url.hostname) : undefined;
    return withResponseHeaders(session.finish(response), subdomainPage);
  },
};
