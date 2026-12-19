import { createFileRoute } from "@tanstack/react-router";

import { overLimit, tooManyRequests } from "#/lib/desktop/rate-limit";
import { apiError, authenticateDesktop, unauthorized } from "#/lib/desktop/service";
import { jsonObject } from "#/lib/mobile/body";
import { deleteHost, putHost } from "#/lib/mobile/service";

/**
 * PUT    /api/hosts/:id  add or update a host. Body: { kind, sealed }.
 * DELETE /api/hosts/:id  remove it.
 * Bearer token.
 */
export const Route = createFileRoute("/api/hosts/$id")({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        const auth = await authenticateDesktop(request);
        if (!auth) return unauthorized();
        const retry = await overLimit(`hosts-put:user:${auth.user.id}`, 60, 600);
        if (retry !== null) return tooManyRequests(retry);
        const body = await jsonObject(request);
        if (!body) return apiError(400, "invalid_json", "The request body isn't valid JSON.");
        return putHost(auth.user.id, params.id, body);
      },
      DELETE: async ({ request, params }) => {
        const auth = await authenticateDesktop(request);
        if (!auth) return unauthorized();
        return deleteHost(auth.user.id, params.id);
      },
    },
  },
});
