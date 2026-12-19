import { createServerFn } from "@tanstack/react-start";
import * as z from "zod";

import { authMiddleware, freshAuthMiddleware } from "#/lib/auth/middleware";
import { overLimit } from "#/lib/desktop/rate-limit";
import { decideUserCode, lookupUserCode, mintLinkCode } from "#/lib/mobile/service";

const userCode = z
  .string()
  .min(8)
  .max(16)
  .regex(/^[A-Za-z0-9 -]+$/);

/** The phone showing this code on /link, if the code is still waiting. */
export const $lookupPhoneCode = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .inputValidator(z.object({ code: userCode }))
  .handler(async ({ context, data }) => {
    // Eight characters from 31 is ~10^12 codes; this keeps guessing pointless.
    if ((await overLimit(`mobile-lookup:user:${context.user.id}`, 30, 600)) !== null) {
      throw new Error("Too many tries. Wait a few minutes and try again.");
    }
    return lookupUserCode(data.code);
  });

/** Approve or turn down the phone showing this code. */
export const $decidePhoneCode = createServerFn({ method: "POST" })
  .middleware([freshAuthMiddleware])
  .inputValidator(z.object({ code: userCode, approve: z.boolean() }))
  .handler(async ({ context, data }) => {
    if ((await overLimit(`mobile-decide:user:${context.user.id}`, 20, 600)) !== null) {
      throw new Error("Too many tries. Wait a few minutes and try again.");
    }
    const ok = await decideUserCode(context.user.id, data.code, data.approve);
    if (!ok) throw new Error("This code expired or was already used. Start again on the phone.");
    return { ok };
  });

/**
 * "Connect your phone" on the account page: a one-time code for a QR. The
 * website has no sync key, so the phone asks for the sync passphrase after.
 */
export const $mintPhoneLink = createServerFn({ method: "POST" })
  .middleware([freshAuthMiddleware])
  .handler(async ({ context }) => {
    if ((await overLimit(`mobile-link:user:${context.user.id}`, 20, 600)) !== null) {
      throw new Error("Too many codes. Wait a few minutes and try again.");
    }
    return mintLinkCode(context.user.id, "web", null);
  });
