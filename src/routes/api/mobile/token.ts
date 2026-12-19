import { createFileRoute } from "@tanstack/react-router";

import { ipFrom } from "#/lib/ai/free-tier";
import { overLimit, tooManyRequests } from "#/lib/desktop/rate-limit";
import { apiError } from "#/lib/desktop/service";
import { jsonObject } from "#/lib/mobile/body";
import { pollDeviceToken } from "#/lib/mobile/service";

/**
 * POST /api/mobile/token
 *
 * The phone's poll. Body: { device_code }. 200 { token, user } once approved,
 * else 400 with error authorization_pending, access_denied, expired_code or
 * invalid_code.
 */
export const Route = createFileRoute("/api/mobile/token")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // One poll every 3 seconds is 200 per 10 minutes; leave room for retries.
        const retry = await overLimit(`mobile-token:ip:${ipFrom(request)}`, 400, 600);
        if (retry !== null) return tooManyRequests(retry);
        const body = await jsonObject(request);
        const code = typeof body?.device_code === "string" ? body.device_code : "";
        if (!/^[A-Za-z0-9_-]{16,128}$/.test(code)) {
          return apiError(400, "invalid_request", "device_code is required.");
        }
        return pollDeviceToken(code, request);
      },
    },
  },
});
