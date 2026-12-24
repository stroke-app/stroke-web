import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import * as z from "zod";

import { Markdown } from "#/components/markdown";
import { GUTTER, LINK, PageHeader, PageShell } from "#/components/page";
import { MEASURE, SPLIT, TAB } from "#/components/rows";
import {
  CHANGELOG_URL,
  changelogHeadQueryOptions,
  type ChangelogEntry,
  groupByMinor,
  mergeSections,
  type MinorRelease,
  type ReleaseChannel,
  useChangelog,
} from "#/lib/changelog";
import { nightlyReleaseQueryOptions } from "#/lib/nightly-release";
import { formatReleaseDate } from "#/lib/releases";
import { REPO_URL, seo } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/changelog")({
  validateSearch: z.object({ channel: z.enum(["stable", "nightly"]).optional() }),
  loaderDeps: ({ search }) => ({ channel: search.channel ?? "stable" }),
  // GitHub being down must not fail the page: it says so and links there.
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(changelogHeadQueryOptions(deps.channel)).catch(() => null),
  head: () =>
    seo({
      title: "Stroke changelog: what changed in each release",
      description:
        "Every release of Stroke, the free and open source database client: new features, improvements and fixes, newest first.",
      path: "/changelog",
      breadcrumbs: [{ name: "Changelog", path: "/changelog" }],
    }),
  component: ChangelogPage,
});

function formatEntryDate(date: string | null): string | null {
  if (!date) return null;
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? date : formatReleaseDate(date);
}

function ChangelogPage() {
  const { channel = "stable" } = Route.useSearch();
  const { data: head, isError } = useQuery(changelogHeadQueryOptions(channel));

  return (
    <PageShell>
      <PageHeader
        align="start"
        title="Changelog"
        description="What changed in Stroke, newest first."
      >
        <nav aria-label="Release channel" className="mt-10 flex gap-7">
          {(["stable", "nightly"] as const).map((c) => (
            <Link
              key={c}
              to="/changelog"
              search={c === "stable" ? {} : { channel: c }}
              activeOptions={{ exact: true, includeSearch: true }}
              className={cn(TAB, "capitalize", channel === c && "text-foreground")}
            >
              {c}
            </Link>
          ))}
        </nav>
        {channel === "nightly" && <NightlyNote />}
      </PageHeader>

      <div className={cn(GUTTER, "pb-28")}>
        {head && (
          <>
            <div className="space-y-20 md:space-y-28">
              {groupByMinor(head.recent).map((m) => (
                <MinorSection key={m.minor} release={m} />
              ))}
            </div>
            <Older key={channel} older={head.older} channel={channel} />
          </>
        )}
        {!head && !isError && <p className="text-[17px] text-faint">Loading the releases.</p>}
        {isError && !head && (
          <p className="text-[17px] text-muted-foreground">
            The changelog didn't load. Read it on{" "}
            <a href={CHANGELOG_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              GitHub
            </a>
            .
          </p>
        )}
      </div>
    </PageShell>
  );
}

function NightlyNote() {
  const { data: n } = useQuery(nightlyReleaseQueryOptions());
  return (
    <p className="mt-6 max-w-[42rem] text-[16px] leading-[1.55] text-muted-foreground">
      Nightly gets each change first and installs beside Stroke.{" "}
      {n && `The newest was built on ${formatReleaseDate(n.published_at)}. `}
      <Link to="/download" hash="nightly" className={LINK}>
        Download Nightly
      </Link>
    </p>
  );
}

const KIND: [RegExp, string][] = [
  [/feature|new/i, "New"],
  [/improve|perf/i, "Improved"],
  [/fix|bug/i, "Fixed"],
];
const kindOf = (title: string) => KIND.find(([re]) => re.test(title))?.[1] ?? "Changed";

/** Items by kind, in a fixed order, with the pull request taken out of the text. */
function notesOf(entries: ChangelogEntry[]) {
  const by = new Map<string, { text: string; version: string; pr?: string }[]>();
  for (const s of mergeSections(entries)) {
    const kind = kindOf(s.title);
    const list = by.get(kind) ?? [];
    for (const it of s.items) {
      const pr = /\s*\(#(\d+)\)\s*$/.exec(it.text);
      list.push({ ...it, text: pr ? it.text.slice(0, pr.index) : it.text, pr: pr?.[1] });
    }
    by.set(kind, list);
  }
  return ["New", "Improved", "Changed", "Fixed"].flatMap((kind) => {
    const items = by.get(kind);
    return items ? [{ kind, items }] : [];
  });
}

function Notes({ entries }: { entries: ChangelogEntry[] }) {
  const notes = notesOf(entries);
  const several = entries.length > 1;
  if (!notes.length) return <p className="text-[17px] text-faint">No notes for this release.</p>;
  return (
    <div className="space-y-10">
      {notes.map(({ kind, items }) => (
        <section key={kind} aria-label={kind}>
          {notes.length > 1 && (
            <h3 className="pb-4 text-[15px] font-medium tracking-normal text-faint">{kind}</h3>
          )}
          <ul className="space-y-4">
            {items.map((it, i) => (
              <li key={i} className="flex items-baseline justify-between gap-8">
                <Markdown
                  text={it.text}
                  repoUrl={REPO_URL}
                  className="min-w-0 text-[17px] leading-[1.55] text-soft"
                />
                {(several || it.pr) && (
                  <Version version={several ? it.version : `#${it.pr}`} pr={it.pr} />
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Which patch a note is from; it opens the pull request when there is one. */
function Version({ version, pr }: { version: string; pr?: string }) {
  const look = "shrink-0 text-[14px] text-faint tabular-nums";
  return pr ? (
    <a
      href={`${REPO_URL}/pull/${pr}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${version}, pull request ${pr}`}
      className={cn(look, "underline-offset-4 hover:text-foreground hover:underline")}
    >
      {version}
    </a>
  ) : (
    <span className={look}>{version}</span>
  );
}

function MinorSection({ release }: { release: MinorRelease }) {
  const id = `v${release.minor}`;
  return (
    <article id={id} className={cn(SPLIT, "scroll-mt-24")}>
      <header className="lg:sticky lg:top-28 lg:self-start">
        <h2 className="text-[2.75rem] leading-none tracking-[-0.045em] tabular-nums md:text-[3.25rem]">
          <a href={`#${id}`}>
            {release.entries.length > 1 ? release.minor : release.entries[0]!.version}
          </a>
        </h2>
        <p className="mt-3 text-[15px] text-faint">
          <time dateTime={release.latestDate ?? undefined}>
            {formatEntryDate(release.latestDate)}
          </time>
        </p>
      </header>
      <div className={cn(MEASURE, "max-w-none lg:pt-2")}>
        <Notes entries={release.entries} />
      </div>
    </article>
  );
}

/** Everything before the recent releases: a line each, opened one at a time. */
function Older({
  older,
  channel,
}: {
  older: { minor: string; date: string | null; releases: number }[];
  channel: ReleaseChannel;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const { data: all, isError } = useChangelog(channel, open !== null);

  // A link to an old version (#v2.7) opens it.
  useEffect(() => {
    const read = () => {
      const minor = window.location.hash.slice(2);
      if (!older.some((o) => o.minor === minor)) return;
      setOpen(minor);
      requestAnimationFrame(() => document.getElementById(`v${minor}`)?.scrollIntoView());
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [older]);

  if (!older.length) return null;
  return (
    <section aria-labelledby="older" className={cn(SPLIT, "pt-24 md:pt-32")}>
      <h2 id="older" className="text-[1.5rem] leading-[1.2] tracking-[-0.035em]">
        Older versions
      </h2>
      <ul>
        {older.map((o) => {
          const on = open === o.minor;
          const release = on && all ? groupByMinor(all).find((m) => m.minor === o.minor) : null;
          return (
            <li key={o.minor} id={`v${o.minor}`} className="scroll-mt-24">
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : o.minor)}
                className="group flex w-full items-baseline gap-6 rounded-sm py-2 text-left text-[17px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "w-14 font-medium tabular-nums transition-colors duration-150 group-hover:text-foreground",
                    on ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {o.minor}
                </span>
                <span className="flex-1 text-[15px] text-faint">{formatEntryDate(o.date)}</span>
                <PlusIcon
                  aria-hidden="true"
                  className={cn(
                    "size-4 shrink-0 self-center text-faint transition-[rotate,color] duration-200 ease-out group-hover:text-foreground motion-reduce:transition-none",
                    on && "rotate-45",
                  )}
                />
              </button>
              {on && (
                <div className="pt-4 pb-12">
                  {release ? (
                    <Notes entries={release.entries} />
                  ) : (
                    <p className="text-[16px] text-faint">
                      {isError ? "These notes didn't load. Try again in a moment." : "Loading."}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
