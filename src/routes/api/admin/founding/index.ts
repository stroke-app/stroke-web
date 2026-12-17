import { createFileRoute } from "@tanstack/react-router";

import { requireAdminSecret } from "#/lib/license/admin-auth";
import {
  exportFoundingJson,
  foundingStats,
  seedFoundingInvites,
  sendFoundingBatch,
} from "#/lib/sponsors/founding-mail";

// GET  /api/admin/founding: counts by status.
// POST /api/admin/founding
//   { "action": "seed" }                      add every past buyer (safe to repeat)
//   { "action": "invite", "limit"?: 40 }      dry run: who the next batch goes to
//   { "action": "invite", "confirm": "send" } send the next batch of invites
//   { "action": "remind", "confirm": "send" } remind people who haven't answered in 14 days
//   { "action": "export" }                    sponsors.json for the desktop app
// Header: Authorization: Bearer <LICENSE_ADMIN_SECRET>
// Runbook: docs/founding-sponsors.md
export const Route = createFileRoute("/api/admin/founding/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const deny = requireAdminSecret(request);
        if (deny) return deny;
        return Response.json({ stats: await foundingStats() });
      },
      POST: async ({ request }) => {
        const deny = requireAdminSecret(request);
        if (deny) return deny;

        let body: { action?: string; limit?: number; confirm?: string };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "invalid_json" }, { status: 400 });
        }

        switch (body.action) {
          case "seed":
            return Response.json(await seedFoundingInvites());
          case "invite":
          case "remind":
            return Response.json(
              await sendFoundingBatch({
                kind: body.action,
                limit: typeof body.limit === "number" ? body.limit : undefined,
                dryRun: body.confirm !== "send",
              }),
            );
          case "export":
            return Response.json(await exportFoundingJson());
          default:
            return Response.json(
              { error: "action must be seed, invite, remind or export" },
              { status: 400 },
            );
        }
      },
    },
  },
});
