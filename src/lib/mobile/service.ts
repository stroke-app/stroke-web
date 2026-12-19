import "@tanstack/react-start/server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";

import { and, count, eq, isNull, lt } from "drizzle-orm";

import { db } from "#/lib/db";
import {
  desktopTokens,
  mobileDeviceCodes,
  mobileLinkCodes,
  relayHosts,
  user,
} from "#/lib/db/schema";
import { apiError, PHONE_OS } from "#/lib/desktop/service";
import { requestGeo } from "#/lib/geo";
import { parseVersion } from "#/lib/license/platform";
import { recordSignIn } from "#/lib/signins";

/**
 * Stroke Pair: the phone app's account and the hosts it can reach.
 *
 * - Sign in on the phone: POST /api/mobile/device hands out a device code and
 *   a short user code. I approve the user code at stroke.click/link, and the
 *   phone's poll of POST /api/mobile/token turns into a token.
 * - Connect your phone: a signed-in desktop app (POST /api/mobile/link) or the
 *   account page mints a one-time code shown as a QR. The phone redeems it at
 *   POST /api/mobile/redeem.
 * - Hosts: GET/PUT/DELETE /api/hosts. Each host's name, relay room and room
 *   key are sealed with the account's sync key before they get here.
 *
 * Phone tokens are rows in `desktop_tokens` (os "ios" or "android"), so
 * /api/me and the sync routes take them as they are. There's no device limit:
 * an account signs in on any number of computers and phones.
 */

const DEVICE_CODE_TTL_MS = 10 * 60_000;
const LINK_CODE_TTL_MS = 5 * 60_000;
/** Seconds between polls the phone is asked to keep. */
export const POLL_INTERVAL_SEC = 3;
/** Easy to read and type: no 0/O, 1/I/L. */
const USER_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const USER_CODE_LEN = 8;
/** Hosts per account: plenty for servers and computers, bounded for abuse. */
const MAX_HOSTS = 50;
const MAX_HOST_SEALED = 4096;
/** The desktop's sealed hand-over: the sync key plus its hosts. */
const MAX_LINK_SEALED = 16_384;

function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

const randomSecret = () => randomBytes(32).toString("base64url");

function newUserCode(): string {
  let out = "";
  for (let i = 0; i < USER_CODE_LEN; i++) {
    out += USER_CODE_ALPHABET[randomInt(USER_CODE_ALPHABET.length)];
  }
  return out;
}

/** "kq7m-3xpa", "KQ7M3XPA", " kq7m 3xpa " all read as "KQ7M3XPA". */
export function normalizeUserCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export const formatUserCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

const isB64u = (v: string) => /^[A-Za-z0-9_-]+$/.test(v);

export type PhoneDevice = {
  deviceId: string;
  deviceName: string | null;
  os: string | null;
  version: string | null;
};

/** What the phone says about itself, cleaned up. Null when the id is missing. */
export function parsePhoneDevice(body: Record<string, unknown>): PhoneDevice | null {
  const deviceId = typeof body.device_id === "string" ? body.device_id : "";
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(deviceId)) return null;
  const os = typeof body.os === "string" && PHONE_OS.has(body.os) ? body.os : null;
  const deviceName =
    typeof body.device_name === "string"
      ? body.device_name
          .replace(/\p{Cc}/gu, "")
          .trim()
          .slice(0, 80) || null
      : null;
  return { deviceId, deviceName, os, version: parseVersion(body.version) ?? null };
}

const publicUser = (u: typeof user.$inferSelect) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  image: u.image ?? null,
});

/** A fresh phone session for `account`. A phone signing in again replaces its old token. */
async function issuePhoneToken(
  account: typeof user.$inferSelect,
  device: PhoneDevice,
  request: Request,
) {
  const now = new Date();
  await db
    .update(desktopTokens)
    .set({ revokedAt: now })
    .where(
      and(
        eq(desktopTokens.userId, account.id),
        eq(desktopTokens.deviceId, device.deviceId),
        isNull(desktopTokens.revokedAt),
      ),
    );
  const token = randomSecret();
  const geo = requestGeo(request);
  await db.insert(desktopTokens).values({
    id: crypto.randomUUID(),
    userId: account.id,
    deviceId: device.deviceId,
    deviceName: device.deviceName,
    os: device.os,
    version: device.version,
    country: geo.country,
    tokenHash: sha256Hex(token),
    lastSeenAt: now,
  });
  await recordSignIn({
    userId: account.id,
    source: "mobile",
    geo,
    deviceId: device.deviceId,
    appVersion: device.version,
    os: device.os,
  });
  return { token, user: publicUser(account) };
}

// ---------------------------------------------------------------------------
// Sign in on the phone
// ---------------------------------------------------------------------------

/** POST /api/mobile/device: a device code to poll with and a user code to show. */
export async function startDeviceFlow(device: PhoneDevice, origin: string): Promise<Response> {
  const now = Date.now();
  const deviceCode = randomSecret();
  // A collision on the unique user code is one in ~10^11; try again if it happens.
  for (let attempt = 0; attempt < 3; attempt++) {
    const userCode = newUserCode();
    try {
      await db.insert(mobileDeviceCodes).values({
        deviceCodeHash: sha256Hex(deviceCode),
        userCode,
        deviceId: device.deviceId,
        deviceName: device.deviceName,
        os: device.os,
        version: device.version,
        expiresAt: new Date(now + DEVICE_CODE_TTL_MS),
      });
      await db
        .delete(mobileDeviceCodes)
        .where(lt(mobileDeviceCodes.expiresAt, new Date(now - 86_400_000)));
      return Response.json(
        {
          device_code: deviceCode,
          user_code: formatUserCode(userCode),
          verify_url: `${origin}/link?code=${formatUserCode(userCode)}`,
          expires_in: DEVICE_CODE_TTL_MS / 1000,
          interval: POLL_INTERVAL_SEC,
        },
        { headers: { "cache-control": "no-store" } },
      );
    } catch (e) {
      if (attempt === 2) throw e;
    }
  }
  return apiError(500, "server_error", "Couldn't start sign-in. Try again.");
}

/** The phone behind a user code, for the /link page. Null when it's unknown, used or expired. */
export async function lookupUserCode(code: string) {
  const [row] = await db
    .select()
    .from(mobileDeviceCodes)
    .where(eq(mobileDeviceCodes.userCode, normalizeUserCode(code)))
    .limit(1);
  if (!row || row.usedAt || row.deniedAt || row.expiresAt.getTime() <= Date.now()) return null;
  return {
    deviceName: row.deviceName,
    os: row.os,
    approved: !!row.approvedAt,
  };
}

/** Approve (or turn down) the phone showing `code`. False when the code is no longer valid. */
export async function decideUserCode(userId: string, code: string, approve: boolean) {
  const now = new Date();
  const rows = await db
    .update(mobileDeviceCodes)
    .set(approve ? { userId, approvedAt: now } : { deniedAt: now })
    .where(
      and(
        eq(mobileDeviceCodes.userCode, normalizeUserCode(code)),
        isNull(mobileDeviceCodes.approvedAt),
        isNull(mobileDeviceCodes.deniedAt),
        isNull(mobileDeviceCodes.usedAt),
      ),
    )
    .returning({ expiresAt: mobileDeviceCodes.expiresAt });
  return rows.length > 0 && rows[0]!.expiresAt.getTime() > now.getTime();
}

/** POST /api/mobile/token: the phone's poll. A token once approved, else why not yet. */
export async function pollDeviceToken(deviceCode: string, request: Request): Promise<Response> {
  const hash = sha256Hex(deviceCode);
  const [row] = await db
    .select()
    .from(mobileDeviceCodes)
    .where(eq(mobileDeviceCodes.deviceCodeHash, hash))
    .limit(1);
  const now = new Date();
  if (!row || row.usedAt) {
    return apiError(400, "invalid_code", "This sign-in has already finished or never started.");
  }
  if (row.expiresAt.getTime() <= now.getTime()) {
    return apiError(400, "expired_code", "This sign-in code expired. Start again on the phone.");
  }
  if (row.deniedAt) return apiError(400, "access_denied", "Sign-in was turned down.");
  if (!row.approvedAt || !row.userId) {
    return apiError(400, "authorization_pending", "Waiting for approval at stroke.click/link.");
  }

  // Burn it before handing out a token, so two racing polls can't both get one.
  const burned = await db
    .update(mobileDeviceCodes)
    .set({ usedAt: now })
    .where(and(eq(mobileDeviceCodes.deviceCodeHash, hash), isNull(mobileDeviceCodes.usedAt)))
    .returning({ userId: mobileDeviceCodes.userId });
  if (burned.length === 0) {
    return apiError(400, "invalid_code", "This sign-in has already finished.");
  }
  const [account] = await db.select().from(user).where(eq(user.id, row.userId)).limit(1);
  if (!account) return apiError(400, "invalid_code", "This account no longer exists.");
  const issued = await issuePhoneToken(
    account,
    { deviceId: row.deviceId, deviceName: row.deviceName, os: row.os, version: row.version },
    request,
  );
  return Response.json(issued, { headers: { "cache-control": "no-store" } });
}

// ---------------------------------------------------------------------------
// Connect your phone (QR from a signed-in desktop or browser)
// ---------------------------------------------------------------------------

/** A one-time, 5-minute code for the QR. `sealed` is the desktop's encrypted hand-over. */
export async function mintLinkCode(
  userId: string,
  source: "desktop" | "web",
  sealed: string | null,
) {
  if (sealed !== null && (sealed.length > MAX_LINK_SEALED || !isB64u(sealed))) {
    throw new Error("The sealed hand-over is too large or not base64url.");
  }
  const code = randomSecret();
  const now = Date.now();
  const expiresAt = now + LINK_CODE_TTL_MS;
  await db.insert(mobileLinkCodes).values({
    codeHash: sha256Hex(code),
    userId,
    source,
    sealed,
    expiresAt: new Date(expiresAt),
  });
  await db.delete(mobileLinkCodes).where(lt(mobileLinkCodes.expiresAt, new Date(now - 86_400_000)));
  return { code, expiresAt };
}

/** POST /api/mobile/redeem: the phone trades the QR's code for its own token. */
export async function redeemLinkCode(
  code: string,
  device: PhoneDevice,
  request: Request,
): Promise<Response> {
  const now = new Date();
  const [row] = await db
    .update(mobileLinkCodes)
    .set({ usedAt: now })
    .where(and(eq(mobileLinkCodes.codeHash, sha256Hex(code)), isNull(mobileLinkCodes.usedAt)))
    .returning();
  if (!row) return apiError(400, "invalid_code", "This code was already used. Show a new one.");
  if (row.expiresAt.getTime() <= now.getTime()) {
    return apiError(400, "expired_code", "This code expired. Show a new one.");
  }
  const [account] = await db.select().from(user).where(eq(user.id, row.userId)).limit(1);
  if (!account) return apiError(400, "invalid_code", "This account no longer exists.");
  const issued = await issuePhoneToken(account, device, request);
  return Response.json(
    { ...issued, source: row.source, sealed: row.sealed },
    { headers: { "cache-control": "no-store" } },
  );
}

// ---------------------------------------------------------------------------
// Hosts
// ---------------------------------------------------------------------------

const HOST_ID = /^[A-Za-z0-9_-]{8,64}$/;
const HOST_KINDS = new Set(["server", "desktop"]);

export async function listHosts(userId: string): Promise<Response> {
  const rows = await db.select().from(relayHosts).where(eq(relayHosts.userId, userId));
  return Response.json(
    {
      hosts: rows.map((h) => ({
        id: h.id,
        kind: h.kind,
        sealed: h.sealed,
        updated_at: h.updatedAt.getTime(),
      })),
    },
    { headers: { "cache-control": "no-store" } },
  );
}

/** Add or update a host. Body: { kind, sealed }. */
export async function putHost(userId: string, id: string, body: unknown): Promise<Response> {
  if (!HOST_ID.test(id)) return apiError(400, "invalid_request", "The host id isn't valid.");
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const kind = typeof b.kind === "string" && HOST_KINDS.has(b.kind) ? b.kind : null;
  const sealed = typeof b.sealed === "string" ? b.sealed : "";
  if (!kind) return apiError(400, "invalid_request", 'kind must be "server" or "desktop".');
  if (!sealed || sealed.length > MAX_HOST_SEALED || !isB64u(sealed)) {
    return apiError(400, "invalid_request", "sealed must be base64url, at most 4 KB.");
  }
  const [existing] = await db
    .select({ id: relayHosts.id })
    .from(relayHosts)
    .where(and(eq(relayHosts.userId, userId), eq(relayHosts.id, id)))
    .limit(1);
  if (!existing) {
    const [{ n } = { n: 0 }] = await db
      .select({ n: count() })
      .from(relayHosts)
      .where(eq(relayHosts.userId, userId));
    if (n >= MAX_HOSTS) {
      return apiError(
        409,
        "host_limit",
        `An account can have ${MAX_HOSTS} hosts. Remove one first.`,
      );
    }
  }
  const now = new Date();
  await db
    .insert(relayHosts)
    .values({ userId, id, kind, sealed, updatedAt: now })
    .onConflictDoUpdate({
      target: [relayHosts.userId, relayHosts.id],
      set: { kind, sealed, updatedAt: now },
    });
  return Response.json({ id, updated_at: now.getTime() });
}

export async function deleteHost(userId: string, id: string): Promise<Response> {
  const rows = await db
    .delete(relayHosts)
    .where(and(eq(relayHosts.userId, userId), eq(relayHosts.id, id)))
    .returning({ id: relayHosts.id });
  if (rows.length === 0) return apiError(404, "not_found", "No host with this id.");
  return new Response(null, { status: 204 });
}
