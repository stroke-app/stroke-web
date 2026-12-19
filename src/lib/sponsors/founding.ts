import "@tanstack/react-start/server-only";
import { asc, eq } from "drizzle-orm";

import { db } from "#/lib/db";
import { foundingSponsors } from "#/lib/db/schema";

/**
 * Founding Sponsors: people who bought a license before Stroke went free.
 * Opt-in only. The invite email links to /sponsors/founding/$token, and
 * nothing is shown publicly until they choose to be listed there.
 */

export type FoundingInvite = {
  name: string | null;
  status: "invited" | "listed" | "declined";
  displayName: string | null;
  url: string | null;
};

/** A plausible token: what scripts/founding-sponsors.ts generates (base64url, 32 bytes). */
const TOKEN = /^[A-Za-z0-9_-]{32,64}$/;

export async function foundingInvite(token: string): Promise<FoundingInvite | null> {
  if (!TOKEN.test(token)) return null;
  const [row] = await db
    .select({
      name: foundingSponsors.name,
      status: foundingSponsors.status,
      displayName: foundingSponsors.displayName,
      url: foundingSponsors.url,
    })
    .from(foundingSponsors)
    .where(eq(foundingSponsors.token, token))
    .limit(1);
  return row ?? null;
}

/** https only, no credentials, at most 200 characters; anything else is dropped. */
export function cleanSponsorUrl(raw: string | undefined): string | null {
  const v = raw?.trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".")) {
      return null;
    }
    const s = u.toString();
    return s.length <= 200 ? s : null;
  } catch {
    return null;
  }
}

/** Save their answer. Returns false for an unknown token. They can change it any time. */
export async function respondFounding(
  token: string,
  answer: { list: boolean; displayName?: string; url?: string },
): Promise<boolean> {
  const invite = await foundingInvite(token);
  if (!invite) return false;
  const displayName = answer.displayName?.trim().slice(0, 60) || invite.name || null;
  await db
    .update(foundingSponsors)
    .set(
      answer.list && displayName
        ? {
            status: "listed",
            displayName,
            url: cleanSponsorUrl(answer.url),
            respondedAt: new Date(),
          }
        : { status: "declined", displayName: null, url: null, respondedAt: new Date() },
    )
    .where(eq(foundingSponsors.token, token));
  return true;
}

/** Everyone who chose to be listed, oldest answer first. */
export async function listedFoundingSponsors(): Promise<{ name: string; url: string | null }[]> {
  const rows = await db
    .select({ name: foundingSponsors.displayName, url: foundingSponsors.url })
    .from(foundingSponsors)
    .where(eq(foundingSponsors.status, "listed"))
    .orderBy(asc(foundingSponsors.respondedAt));
  return rows.filter((r): r is { name: string; url: string | null } => !!r.name);
}
