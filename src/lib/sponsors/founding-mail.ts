import "@tanstack/react-start/server-only";
import { randomBytes } from "node:crypto";

import { render } from "@react-email/render";
import { and, eq, gt, isNotNull, isNull, lt, sql } from "drizzle-orm";

import { env } from "#/env/server";
import { db } from "#/lib/db";
import { foundingSponsors, payments, user } from "#/lib/db/schema";
import { sendTransactionalEmail } from "#/lib/mail/client";
import { OpenSourceEmail } from "#/lib/mail/templates/open-source";

import { listedFoundingSponsors } from "./founding";

/**
 * Inviting past buyers to be Founding Sponsors, step by step, from
 * POST /api/admin/founding (see docs/founding-sponsors.md). Every step can
 * run again safely: seeding skips people already there, and each email goes
 * once per person because its timestamp is set as it's sent.
 */

const DAY_MS = 86_400_000;
/** How long after the first email people may still ask for a refund. */
export const REFUND_WINDOW_DAYS = 30;
/** Wait this long before reminding someone who hasn't answered. */
export const REMIND_AFTER_DAYS = 14;
/** Emails per request: stays well inside a Worker's subrequest limit. */
export const MAX_BATCH = 40;

const token = () => randomBytes(32).toString("base64url");

/**
 * Add everyone who paid for Stroke: a succeeded, non-zero payment that wasn't
 * refunded. Team members covered by a domain and giveaway winners didn't pay,
 * so they aren't here. One row per email (lowercased).
 */
export async function seedFoundingInvites(): Promise<{ added: number; total: number }> {
  const buyers = await db
    .selectDistinct({ email: user.email, name: user.name })
    .from(payments)
    .innerJoin(user, eq(user.id, payments.userId))
    .where(and(eq(payments.status, "succeeded"), gt(payments.amount, 0)));

  const seen = new Set<string>();
  const rows = [];
  for (const b of buyers) {
    const email = b.email.trim().toLowerCase();
    if (!email || seen.has(email)) continue;
    seen.add(email);
    rows.push({ email, name: b.name || null, token: token() });
  }

  let added = 0;
  // D1 caps bound parameters per statement: insert in small chunks.
  for (let i = 0; i < rows.length; i += 20) {
    const res = await db
      .insert(foundingSponsors)
      .values(rows.slice(i, i + 20))
      .onConflictDoNothing()
      .returning({ email: foundingSponsors.email });
    added += res.length;
  }
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(foundingSponsors);
  return { added, total: n ?? 0 };
}

const refundDate = (from: Date) =>
  new Date(from.getTime() + REFUND_WINDOW_DAYS * DAY_MS).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

/** Who the next batch goes to: first invites, or reminders after two weeks. */
function pending(kind: "invite" | "remind") {
  return kind === "invite"
    ? and(eq(foundingSponsors.status, "invited"), isNull(foundingSponsors.invitedAt))
    : and(
        eq(foundingSponsors.status, "invited"),
        isNotNull(foundingSponsors.invitedAt),
        isNull(foundingSponsors.remindedAt),
        lt(foundingSponsors.invitedAt, new Date(Date.now() - REMIND_AFTER_DAYS * DAY_MS)),
      );
}

export async function sendFoundingBatch(opts: {
  kind: "invite" | "remind";
  limit?: number;
  /** false only when the caller passed confirm: "send". */
  dryRun: boolean;
}) {
  const limit = Math.max(1, Math.min(MAX_BATCH, opts.limit ?? MAX_BATCH));
  const where = pending(opts.kind);
  const [{ n: waiting }] = await db
    .select({ n: sql<number>`count(*)` })
    .from(foundingSponsors)
    .where(where);
  const batch = await db.select().from(foundingSponsors).where(where).limit(limit);

  const subject =
    opts.kind === "invite"
      ? "Stroke is free now. Thank you for buying it"
      : "Still want your name on Stroke?";

  if (opts.dryRun) {
    return {
      dryRun: true,
      kind: opts.kind,
      subject,
      waiting,
      wouldSend: batch.map((r) => r.email),
    };
  }

  let sent = 0;
  const failed: string[] = [];
  for (const r of batch) {
    const invitedAt = r.invitedAt ?? new Date();
    const html = await render(
      OpenSourceEmail({
        name: r.name,
        optInUrl: `${env.VITE_BASE_URL}/sponsors/founding/${r.token}`,
        refundBy: refundDate(invitedAt),
        reminder: opts.kind === "remind",
      }),
    );
    const ok = await sendTransactionalEmail({ to: r.email, subject, body: html });
    if (!ok) {
      failed.push(r.email);
      continue;
    }
    sent++;
    await db
      .update(foundingSponsors)
      .set(opts.kind === "invite" ? { invitedAt } : { remindedAt: new Date() })
      .where(eq(foundingSponsors.email, r.email));
  }
  return { dryRun: false, kind: opts.kind, sent, failed, remaining: waiting - sent };
}

/** Counts by status, for checking progress. */
export async function foundingStats() {
  const rows = await db
    .select({
      status: foundingSponsors.status,
      n: sql<number>`count(*)`,
      invited: sql<number>`sum(case when ${foundingSponsors.invitedAt} is not null then 1 else 0 end)`,
      reminded: sql<number>`sum(case when ${foundingSponsors.remindedAt} is not null then 1 else 0 end)`,
    })
    .from(foundingSponsors)
    .groupBy(foundingSponsors.status);
  return rows;
}

/** The app's src/lib/sponsors.json, from everyone who said yes. */
export async function exportFoundingJson() {
  const founding = await listedFoundingSponsors();
  return { founding: founding.map((f) => (f.url ? f : { name: f.name })) };
}
