import { createFileRoute } from "@tanstack/react-router";

import { overLimit, tooManyRequests } from "#/lib/desktop/rate-limit";
import { authenticateDesktop, unauthorized } from "#/lib/desktop/service";
import { listHosts } from "#/lib/mobile/service";

/**
 * GET /api/hosts: the account's relay hosts, each sealed with the sync key.
 * Bearer token (desktop app, phone app or strokedb).
 */
export const Route = createFileRoute("/api/hosts/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authenticateDesktop(request);
        if (!auth) return unauthorized();
        const retry = await overLimit(`hosts-get:user:${auth.user.id}`, 120, 60);
        if (retry !== null) return tooManyRequests(retry);
        return listHosts(auth.user.id);
      },
    },
  },
});
