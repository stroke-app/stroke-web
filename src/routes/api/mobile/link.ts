import { createFileRoute } from "@tanstack/react-router";

import { overLimit, tooManyRequests } from "#/lib/desktop/rate-limit";
import { apiError, authenticateDesktop, unauthorized } from "#/lib/desktop/service";
import { jsonObject } from "#/lib/mobile/body";
import { mintLinkCode } from "#/lib/mobile/service";

/**
 * POST /api/mobile/link
 *
 * "Connect your phone" from the signed-in desktop app. Body: { sealed } (the
 * sync key and hosts, encrypted with a key that is only in the QR). Returns
 * { code, expires_at }. Bearer token.
 */
export const Route = createFileRoute("/api/mobile/link")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = await authenticateDesktop(request);
        if (!auth) return unauthorized();
        const retry = await overLimit(`mobile-link:user:${auth.user.id}`, 20, 600);
        if (retry !== null) return tooManyRequests(retry);
        const body = await jsonObject(request);
        const sealed = typeof body?.sealed === "string" ? body.sealed : null;
        try {
          const { code, expiresAt } = await mintLinkCode(auth.user.id, "desktop", sealed);
          return Response.json(
            { code, expires_at: expiresAt },
            { headers: { "cache-control": "no-store" } },
          );
        } catch (e) {
          return apiError(400, "invalid_request", e instanceof Error ? e.message : String(e));
        }
      },
    },
  },
});
