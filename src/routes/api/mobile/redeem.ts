import { createFileRoute } from "@tanstack/react-router";

import { ipFrom } from "#/lib/ai/free-tier";
import { overLimit, tooManyRequests } from "#/lib/desktop/rate-limit";
import { apiError } from "#/lib/desktop/service";
import { jsonObject } from "#/lib/mobile/body";
import { parsePhoneDevice, redeemLinkCode } from "#/lib/mobile/service";

/**
 * POST /api/mobile/redeem
 *
 * The phone trades the code from a "Connect your phone" QR for its own token.
 * Body: { code, device_id, device_name, os, version }. Returns
 * { token, user, source, sealed }.
 */
export const Route = createFileRoute("/api/mobile/redeem")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Codes are 256-bit, so guessing is hopeless; this only bounds abuse.
        const retry = await overLimit(`mobile-redeem:ip:${ipFrom(request)}`, 30, 600);
        if (retry !== null) return tooManyRequests(retry);
        const body = await jsonObject(request);
        const code = typeof body?.code === "string" ? body.code : "";
        const device = body && parsePhoneDevice(body);
        if (!/^[A-Za-z0-9_-]{16,128}$/.test(code) || !device) {
          return apiError(400, "invalid_request", "code and device_id are required.");
        }
        return redeemLinkCode(code, device, request);
      },
    },
  },
});
