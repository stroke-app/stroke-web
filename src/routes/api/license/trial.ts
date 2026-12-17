import { createFileRoute } from "@tanstack/react-router";

/**
 * Stroke is free and open source: there is no trial any more.
 *
 * Stroke 2.x still calls this on launch and locks the app when the trial it
 * gets back has expired. So every device gets a trial that never runs out,
 * and nothing about the device is recorded. `trial_days` is huge as well as
 * `days_remaining`, for clients that recompute the end from `started_at`.
 */
const FOREVER_DAYS = 36_500;

export const Route = createFileRoute("/api/license/trial")({
  server: {
    handlers: {
      POST: async () =>
        Response.json({
          started_at: Math.floor(Date.now() / 1000),
          trial_days: FOREVER_DAYS,
          days_remaining: FOREVER_DAYS,
          expired: false,
        }),
    },
  },
});
