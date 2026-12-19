import { createFileRoute } from "@tanstack/react-router";

import { ipFrom } from "#/lib/ai/free-tier";
import { overLimit, tooManyRequests } from "#/lib/desktop/rate-limit";
import { apiError } from "#/lib/desktop/service";
import { jsonObject } from "#/lib/mobile/body";
import { parsePhoneDevice, startDeviceFlow } from "#/lib/mobile/service";

/**
 * POST /api/mobile/device
 *
 * Starts sign-in on the phone. Body: { device_id, device_name, os, version }.
 * Returns { device_code, user_code, verify_url, expires_in, interval }.
 */
export const Route = createFileRoute("/api/mobile/device")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const retry = await overLimit(`mobile-device:ip:${ipFrom(request)}`, 20, 600);
        if (retry !== null) return tooManyRequests(retry);
        const body = await jsonObject(request);
        const device = body && parsePhoneDevice(body);
        if (!device) return apiError(400, "invalid_request", "device_id is required.");
        return startDeviceFlow(device, new URL(request.url).origin);
      },
    },
  },
});
