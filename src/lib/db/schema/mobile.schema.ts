import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth.schema";

/**
 * Phone sign-in without a redirect: the Stroke phone app asks for a code pair,
 * shows the short `user_code`, and polls with the long `device_code` while I
 * approve the short one at stroke.click/link. Only the SHA-256 of the device
 * code is stored. `user_id` is set when someone approves it.
 */
export const mobileDeviceCodes = sqliteTable(
  "mobile_device_codes",
  {
    /** Hex SHA-256 of the device code the phone polls with. */
    deviceCodeHash: text("device_code_hash").primaryKey(),
    /** The short code shown on the phone, e.g. "KQ7M-3XPA" (stored without the dash). */
    userCode: text("user_code").notNull().unique(),
    deviceId: text("device_id").notNull(),
    deviceName: text("device_name"),
    /** "ios" | "android". */
    os: text("os"),
    version: text("version"),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    approvedAt: integer("approved_at", { mode: "timestamp_ms" }),
    deniedAt: integer("denied_at", { mode: "timestamp_ms" }),
    usedAt: integer("used_at", { mode: "timestamp_ms" }),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
  },
  (t) => [index("mobile_device_codes_expires_at_idx").on(t.expiresAt)],
);

/**
 * "Connect your phone": a signed-in desktop app or browser mints a one-time
 * code and shows it as a QR. The phone redeems it for its own token. The
 * desktop also leaves `sealed` here: its sync key and hosts, encrypted with a
 * key that is only in the QR, so this table never holds anything readable.
 */
export const mobileLinkCodes = sqliteTable(
  "mobile_link_codes",
  {
    /** Hex SHA-256 of the code in the QR. */
    codeHash: text("code_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Where it was made: "desktop" or "web". */
    source: text("source").notNull(),
    /** base64url ciphertext from the desktop, or null from the website. */
    sealed: text("sealed"),
    usedAt: integer("used_at", { mode: "timestamp_ms" }),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
  },
  (t) => [index("mobile_link_codes_expires_at_idx").on(t.expiresAt)],
);

/**
 * Machines that answer the phone through the relay (`strokedb pair` on a
 * server, or the desktop app). `sealed` is the host's name, relay room and
 * room key, encrypted with the account's sync key: the server can list an
 * account's hosts but can't reach any of them.
 */
export const relayHosts = sqliteTable(
  "relay_hosts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Chosen by the host, stable across restarts. */
    id: text("id").notNull(),
    /** "server" | "desktop". */
    kind: text("kind").notNull(),
    /** base64url ciphertext, sealed with the sync key. */
    sealed: text("sealed").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] })],
);
