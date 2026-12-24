import { queryOptions, useQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as z from "zod";

import { env } from "#/env/server";

import { REPO_SLUG } from "./releases";

/** Human-facing link to the changelog source on GitHub. */
export const CHANGELOG_URL = `https://github.com/${REPO_SLUG}/blob/master/CHANGELOG.md`;
// Server-side proxy (src/routes/api/changelog.ts), cached, avoids rate limits.
const CHANGELOG_API = "/api/changelog";

export interface ChangelogEntry {
  /** e.g. "1.0.0" */
  version: string;
  /** raw date string from the header (e.g. "2026-07-01"), or null */
  date: string | null;
  /** markdown body between this version header and the next */
  body: string;
}

// Matches a version heading like "## [1.0.0] - 2026-07-01". Requires exactly
// two hashes, so "###"/"####" section headings inside an entry are left alone.
const VERSION_HEADER = /^##\s+\[?([^\]\s]+)\]?\s*(?:[-–—]\s*(.+))?$/;

/**
 * Split a CHANGELOG.md into per-version entries, newest first (source order).
 * Anything before the first version heading (title, intro) is ignored.
 */
export function parseChangelog(markdown: string): ChangelogEntry[] {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const entries: ChangelogEntry[] = [];
  let current: ChangelogEntry | null = null;
  let buffer: string[] = [];

  const flush = () => {
    if (current) {
      current.body = buffer.join("\n").trim();
      entries.push(current);
    }
    buffer = [];
  };

  for (const line of lines) {
    const m = VERSION_HEADER.exec(line);
    if (m) {
      flush();
      current = { version: m[1], date: m[2]?.trim() ?? null, body: "" };
      continue;
    }
    if (current) buffer.push(line);
  }
  flush();

  return entries;
}

export type ReleaseChannel = "stable" | "nightly";

/**
 * One minor version with all of its patch releases (2.7.0, 2.7.1, ... 2.7.5):
 * the changelog reads as a handful of releases, not a patch per merged PR.
 */
export interface MinorRelease {
  /** "2.7" */
  minor: string;
  /** Newest first, as in the file. */
  entries: ChangelogEntry[];
  /** The newest patch's date, and the oldest's. */
  latestDate: string | null;
  firstDate: string | null;
}

/** Group entries by major.minor, keeping the file's newest-first order. */
export function groupByMinor(entries: ChangelogEntry[]): MinorRelease[] {
  const out: MinorRelease[] = [];
  for (const e of entries) {
    const m = /^v?(\d+)\.(\d+)/.exec(e.version);
    const minor = m ? `${m[1]}.${m[2]}` : e.version;
    const last = out.at(-1);
    if (last && last.minor === minor) {
      last.entries.push(e);
      last.firstDate = e.date ?? last.firstDate;
    } else {
      out.push({ minor, entries: [e], latestDate: e.date, firstDate: e.date });
    }
  }
  return out;
}

/** "### Bug Fixes" style sections across a minor's patches, in one body each. */
export function mergeSections(
  entries: ChangelogEntry[],
): { title: string; items: { text: string; version: string }[] }[] {
  const order: string[] = [];
  const by = new Map<string, { text: string; version: string }[]>();
  for (const e of entries) {
    let title = "Changes";
    for (const line of e.body.split("\n")) {
      const h = /^###\s+(.*)$/.exec(line);
      if (h) {
        title = h[1].trim();
        continue;
      }
      const item = /^\s*[-*]\s+(.*)$/.exec(line);
      if (!item) continue;
      if (!by.has(title)) {
        by.set(title, []);
        order.push(title);
      }
      by.get(title)!.push({ text: item[1].trim(), version: e.version });
    }
  }
  return order.map((title) => ({ title, items: by.get(title)! }));
}

async function fetchChangelog(channel: ReleaseChannel = "stable"): Promise<ChangelogEntry[]> {
  const res = await fetch(
    channel === "nightly" ? `${CHANGELOG_API}?channel=nightly` : CHANGELOG_API,
  );
  // A failed response carries an error object, not markdown, so surface it as a
  // query error instead of rendering the raw JSON.
  if (!res.ok) throw new Error(`Changelog API responded with ${res.status}`);
  const text = await res.text();
  return parseChangelog(text);
}

/**
 * Shared query config so the changelog can be prefetched (e.g. on nav hover)
 * and read by the page from the same cache entry.
 */
export const changelogQueryOptions = (channel: ReleaseChannel = "stable") =>
  queryOptions({
    queryKey: ["changelog", channel],
    queryFn: () => fetchChangelog(channel),
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    retry: 1,
  });

/** The whole file. Off until an older version is opened. */
export function useChangelog(channel: ReleaseChannel, enabled: boolean) {
  return useQuery({ ...changelogQueryOptions(channel), enabled });
}

export interface ReleaseTag {
  name: string;
  sha: string;
}

async function fetchTags(): Promise<ReleaseTag[]> {
  const res = await fetch("/api/tags");
  if (!res.ok) throw new Error(`Tags API responded with ${res.status}`);
  const data: unknown = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected tags payload");
  return data as ReleaseTag[];
}

/** The tag for a changelog version, whether the repo tags it "v2.2.0" or "2.2.0". */
export function findTag(tags: ReleaseTag[] | undefined, version: string) {
  return tags?.find((t) => t.name === `v${version}` || t.name === version) ?? null;
}

export function useReleaseTags() {
  return useQuery({
    queryKey: ["github-tags"],
    queryFn: fetchTags,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    retry: 1,
  });
}

/** Versions shown open. The older ones are a list to open, loaded when asked for. */
export const RECENT_MINORS = 4;

export interface ChangelogHead {
  recent: ChangelogEntry[];
  older: { minor: string; date: string | null; releases: number }[];
}

export function splitChangelog(entries: ChangelogEntry[]): ChangelogHead {
  const minors = groupByMinor(entries);
  return {
    recent: minors.slice(0, RECENT_MINORS).flatMap((m) => m.entries),
    older: minors
      .slice(RECENT_MINORS)
      .map((m) => ({ minor: m.minor, date: m.latestDate, releases: m.entries.length })),
  };
}

const HEAD_MS = 5 * 60 * 1000;
// The finished result per isolate, never the promise: see latest-release.ts.
const heads = new Map<ReleaseChannel, { at: number; head: ChangelogHead }>();

/**
 * The recent releases, rendered into the page so it opens with its notes in
 * place and crawlers that run no scripts can read them. The whole file is
 * 250 KB, so the rest stays out of the HTML.
 */
const $getChangelogHead = createServerFn({ method: "GET" })
  .inputValidator(z.enum(["stable", "nightly"]))
  .handler(async ({ data: channel }) => {
    const known = heads.get(channel);
    if (known && Date.now() - known.at <= HEAD_MS) return known.head;
    try {
      const res = await fetch(
        `https://api.github.com/repos/${REPO_SLUG}/contents/CHANGELOG.md?ref=${channel === "nightly" ? "nightly" : "master"}`,
        {
          headers: {
            Accept: "application/vnd.github.raw",
            "User-Agent": "stroke-web (stroke.click)",
            ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}),
          },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!res.ok) throw new Error(`GitHub responded with ${res.status}`);
      const head = splitChangelog(parseChangelog(await res.text()));
      heads.set(channel, { at: Date.now(), head });
      return head;
    } catch (error) {
      if (known) return known.head;
      throw error;
    }
  });

export const changelogHeadQueryOptions = (channel: ReleaseChannel = "stable") =>
  queryOptions({
    queryKey: ["changelog-head", channel],
    queryFn: () => $getChangelogHead({ data: channel }),
    staleTime: HEAD_MS,
    retry: 1,
  });
