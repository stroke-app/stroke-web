import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Pay-what-you-want sponsorships (the Dodo "Sponsor Stroke" product). They pay
 * for the Apple and Windows signing certificates; the total feeds the goal
 * bar on /sponsors. Never linked to a license.
 */
export const sponsorPayments = sqliteTable("sponsor_payments", {
  /** Dodo payment id. */
  id: text("id").primaryKey(),
  /** Smallest currency unit, as Dodo reports it. */
  amount: integer("amount").notNull(),
  currency: text("currency").notNull(),
  name: text("name"),
  refunded: integer("refunded", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
});

/**
 * People who bought a license before Stroke became free, invited to be listed
 * as Founding Sponsors. One row per buyer email. Nobody is listed until they
 * say yes on /sponsors/founding/$token; `token` is the secret in their email
 * link. Filled and mailed by scripts/founding-sponsors.ts.
 */
export const foundingSponsors = sqliteTable("founding_sponsors", {
  /** Lowercased buyer email. */
  email: text("email").primaryKey(),
  /** The buyer's name from their account or receipt, used to greet them. */
  name: text("name"),
  /** Random, unguessable: the opt-in link. */
  token: text("token").notNull().unique(),
  /** invited, listed or declined. */
  status: text("status", { enum: ["invited", "listed", "declined"] })
    .notNull()
    .default("invited"),
  /** The name shown on the sponsors wall, as they typed it. */
  displayName: text("display_name"),
  /** Optional link on their name (https only). */
  url: text("url"),
  invitedAt: integer("invited_at", { mode: "timestamp_ms" }),
  remindedAt: integer("reminded_at", { mode: "timestamp_ms" }),
  respondedAt: integer("responded_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
});
