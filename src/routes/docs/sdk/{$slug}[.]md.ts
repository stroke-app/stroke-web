import { createFileRoute } from "@tanstack/react-router";

import { sdkDocMarkdown, sdkDocPath } from "#/lib/sdk-docs";
import { SITE_URL } from "#/lib/seo";

/** A docs page as text, for agents. Canonicalizes to the HTML page for search engines. */
export const Route = createFileRoute("/docs/sdk/{$slug}.md")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const text = await sdkDocMarkdown(params.slug, SITE_URL);
        const canonical = `${SITE_URL}${sdkDocPath(params.slug)}`;
        return new Response(text ?? "There is no page of that name. The list is in /llms.txt.\n", {
          status: text ? 200 : 404,
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": text ? "public, max-age=3600" : "no-store",
            ...(text
              ? { Link: `<${canonical}>; rel="canonical"` }
              : { "X-Robots-Tag": "noindex, nofollow" }),
          },
        });
      },
    },
  },
});
