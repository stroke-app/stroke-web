import { createFileRoute } from "@tanstack/react-router";

import { LandingPage } from "#/components/landing-page";
import { FAQ_ITEMS } from "#/lib/faq";
import { latestReleaseQueryOptions } from "#/lib/latest-release";
import { approvedReviewsQueryOptions } from "#/lib/reviews/functions";
import { ENGINES, faqPage, seo, SITE_IDENTITY, softwareApplication } from "#/lib/seo";

const DESCRIPTION =
  "A free, open source database client for PostgreSQL, MySQL, SQLite, MongoDB, Redis and 23 more, on Mac, Windows and Linux. With an AI agent and an MCP server.";

const APP = softwareApplication({
  path: "/",
  description: `A free, open source database client for macOS, Windows and Linux. It connects to ${ENGINES}, has an AI agent of its own, and runs an MCP server so Claude Code, Cursor and other agents can query the same databases.`,
});

export const Route = createFileRoute("/")({
  // Await so approved reviews are in the SSR HTML (SEO + no layout shift),
  // not just the client-hydrated cache.
  loader: async ({ context }) => {
    // Reviews and the latest release render on the server (SEO, and the hero
    // button shows its version without a flash).
    await Promise.all([
      // The page renders without either of them, so the database or GitHub
      // being slow or down must never fail it (the download routes do the same).
      context.queryClient.ensureQueryData(approvedReviewsQueryOptions()).catch(() => null),
      context.queryClient.ensureQueryData(latestReleaseQueryOptions()).catch(() => null),
    ]);
  },
  head: () =>
    seo({
      title: "Stroke database client: free, open source, for Mac, Windows, Linux",
      description: DESCRIPTION,
      path: "/",
      schema: [...SITE_IDENTITY, APP, faqPage(FAQ_ITEMS)],
    }),
  component: LandingPage,
});
