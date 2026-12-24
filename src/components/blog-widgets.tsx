import { Link } from "@tanstack/react-router";
import { CheckIcon, ChevronDownIcon, CopyIcon } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";

import { COMPETITORS, STROKE_FACTS } from "#/lib/competitors";
import { SHIPPED_ENGINES } from "#/lib/engines";
import { cn } from "#/lib/utils";

/**
 * Interactive pieces a blog post can place with a line of its own:
 * `{{client-picker}}`, `{{compare}}`, `{{engines}}` or `{{mcp-config}}`.
 * Everything they say about other clients comes from lib/competitors.ts,
 * which holds only what each vendor publishes.
 */
// The shared-studio post's figures (Safis), loaded only on that page.
const ShareFigure = lazy(() => import("#/components/blog/shared-studio-figures"));

export function BlogWidget({ name }: { name: string }) {
  if (name.startsWith("share-")) {
    return (
      <Suspense fallback={<div className="my-8 aspect-[2/1] w-full rounded-lg bg-ink/[0.03]" />}>
        <ShareFigure name={name} />
      </Suspense>
    );
  }
  switch (name) {
    case "client-picker":
      return <ClientPicker />;
    case "compare":
      return <CompareTable />;
    case "engines":
      return <EngineGrid />;
    case "mcp-config":
      return <McpConfig />;
    default:
      return null;
  }
}

// ── Client picker ────────────────────────────────────────────────────────────

type Os = "macOS" | "Windows" | "Linux";
type Price = "free" | "any";
type Opens = "any" | "PostgreSQL" | "MySQL" | "MongoDB" | "Redis";

interface Row {
  name: string;
  slug?: string;
  os: Os[];
  free: boolean;
  /** Where a client opens only some databases. Unset: a general one. */
  opens?: string;
  needsProject: boolean;
  note: string;
}

/** The published facts, reduced to what the picker filters on. */
const ROWS: Row[] = [
  {
    name: "Stroke",
    os: ["macOS", "Windows", "Linux"],
    free: true,
    needsProject: false,
    note: STROKE_FACTS.pricing,
  },
  ...COMPETITORS.map(
    (c): Row => ({
      name: c.name,
      slug: c.slug,
      os: (["macOS", "Windows", "Linux"] as Os[]).filter(
        (o) => c.platforms.includes(o) || c.platforms.startsWith("Anywhere"),
      ),
      free: /^free|edition free/i.test(c.pricing),
      opens: c.opens,
      needsProject: /project/i.test(c.needs),
      note: c.pricing,
    }),
  ),
];

/** General clients that also open these, from each vendor's list. "paid": not in the free edition. */
const NOSQL: Record<string, { MongoDB: "yes" | "paid"; Redis: "yes" | "paid" }> = {
  tableplus: { MongoDB: "yes", Redis: "yes" },
  datagrip: { MongoDB: "yes", Redis: "yes" },
  dbgate: { MongoDB: "yes", Redis: "yes" },
  dbeaver: { MongoDB: "paid", Redis: "paid" },
  "beekeeper-studio": { MongoDB: "paid", Redis: "yes" },
};

/** Whether a client opens a database at the price asked for. */
function opens(row: Row, db: Opens, price: Price) {
  if (db === "any" || row.name === "Stroke") return true;
  if (db === "MongoDB" || db === "Redis") {
    const has = row.slug ? NOSQL[row.slug]?.[db] : undefined;
    return has ? has === "yes" || price === "any" : row.opens === db;
  }
  return !row.opens || row.slug === "dbgate" || row.opens.includes(db);
}

/** A choice inside a sentence: a native select drawn as an underlined word. */
function Pick<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <span className="relative inline-flex items-baseline">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="field-sizing-content cursor-pointer appearance-none bg-transparent pr-5 text-foreground underline decoration-ink/30 decoration-1 underline-offset-[6px] transition-colors duration-150 outline-none hover:decoration-ink focus-visible:decoration-ink focus-visible:decoration-2 [&>option]:bg-background [&>option]:text-base"
      >
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-[0.3em] size-4 text-faint"
      />
    </span>
  );
}

export function ClientPicker() {
  const [os, setOs] = useState<Os>("macOS");
  const [db, setDb] = useState<Opens>("any");
  const [price, setPrice] = useState<Price>("any");
  const fits = ROWS.filter(
    (r) =>
      r.os.includes(os) && opens(r, db, price) && (price === "any" || r.free) && !r.needsProject,
  );

  return (
    <div className="my-12" role="group" aria-label="Find a database client">
      <p className="text-[1.5rem] leading-[1.6] font-medium tracking-[-0.025em] text-muted-foreground md:text-[1.75rem]">
        I&rsquo;m on{" "}
        <Pick
          label="Your computer"
          value={os}
          onChange={setOs}
          options={[
            ["macOS", "a Mac"],
            ["Windows", "Windows"],
            ["Linux", "Linux"],
          ]}
        />{" "}
        and I work with{" "}
        <Pick
          label="Your database"
          value={db}
          onChange={setDb}
          options={[
            ["any", "any database"],
            ["PostgreSQL", "PostgreSQL"],
            ["MySQL", "MySQL"],
            ["MongoDB", "MongoDB"],
            ["Redis", "Redis"],
          ]}
        />
        . I&rsquo;ll take{" "}
        <Pick
          label="Price"
          value={price}
          onChange={setPrice}
          options={[
            ["any", "free or paid"],
            ["free", "free only"],
          ]}
        />
        .
      </p>
      <ul className="mt-8 space-y-4" aria-live="polite">
        {fits.map((r) => (
          <li key={r.name} className="grid gap-x-8 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <Link
              {...(r.slug
                ? { to: "/compare/$slug" as const, params: { slug: r.slug } }
                : { to: "/download" as const })}
              className="text-[17px] font-medium text-foreground underline-offset-4 hover:underline"
            >
              {r.name}
            </Link>
            <span className="text-[16px] text-muted-foreground">
              {r.note}
              {r.opens && r.opens.length < 20 && `. Opens ${r.opens}.`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Compare table ────────────────────────────────────────────────────────────

export function CompareTable() {
  const rows = [{ name: "Stroke", ...STROKE_FACTS }, ...COMPETITORS];
  return (
    <div className="my-10 overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-[15px] leading-[1.5]">
        <thead>
          <tr className="text-[14px] text-faint">
            {["Client", "Built on", "Runs on", "Price"].map((h) => (
              <th key={h} scope="col" className="pr-6 pb-3 font-normal last:pr-0">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-t border-border align-top text-muted-foreground">
              <th scope="row" className="py-3 pr-6 font-medium text-foreground">
                {r.name}
              </th>
              <td className="py-3 pr-6">{r.runtime}</td>
              <td className="py-3 pr-6">{r.platforms}</td>
              <td className="py-3">{r.pricing}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Engines ──────────────────────────────────────────────────────────────────

export function EngineGrid() {
  return (
    <ul className="my-10 grid grid-cols-2 gap-x-6 gap-y-3.5 sm:grid-cols-3">
      {SHIPPED_ENGINES.map((e) => (
        <li key={e.slug}>
          <Link
            to="/databases/$engine"
            params={{ engine: e.slug }}
            className="flex items-center gap-2.5 text-[16px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            <e.Icon className="size-[18px] shrink-0" color={e.color} />
            {e.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ── MCP config ───────────────────────────────────────────────────────────────

const TOKEN = "<token from Stroke's MCP panel>";
const URL = "http://127.0.0.1:4319/mcp";
const MCP_CLIENTS = [
  {
    id: "claude-code",
    label: "Claude Code",
    lang: "Terminal",
    text: `claude mcp add --transport http stroke ${URL} --header "Authorization: Bearer ${TOKEN}"`,
  },
  {
    id: "claude",
    label: "Claude Desktop",
    lang: "claude_desktop_config.json",
    text: JSON.stringify(
      { mcpServers: { stroke: { url: URL, headers: { Authorization: `Bearer ${TOKEN}` } } } },
      null,
      2,
    ),
  },
  {
    id: "vscode",
    label: "VS Code",
    lang: ".vscode/mcp.json",
    text: JSON.stringify(
      {
        servers: {
          stroke: { type: "http", url: URL, headers: { Authorization: `Bearer ${TOKEN}` } },
        },
      },
      null,
      2,
    ),
  },
] as const;

export function McpConfig() {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);
  const c = MCP_CLIENTS[active];
  return (
    <div className="my-10">
      <div className="-ml-3 flex items-center gap-0.5 pb-3" role="tablist" aria-label="MCP client">
        {MCP_CLIENTS.map((m, i) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={cn(
              "h-8 rounded-full px-2.5 text-[14px] whitespace-nowrap transition-[background-color,color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] sm:px-3",
              i === active
                ? "bg-ink/[0.08] text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m.label}
          </button>
        ))}
        <span className="ms-auto hidden font-mono text-[12px] text-faint sm:inline">{c.lang}</span>
        <button
          type="button"
          aria-label={copied ? "Copied" : "Copy"}
          onClick={() => void navigator.clipboard.writeText(c.text).then(() => setCopied(true))}
          className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out hover:bg-ink/[0.06] hover:text-foreground active:scale-[0.97]"
        >
          {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
        </button>
      </div>
      <pre className="overflow-x-auto rounded-xl bg-card px-5 py-4 font-mono text-[13.5px] leading-[1.7] text-foreground">
        <code>{c.text}</code>
      </pre>
      <p className="mt-3 text-[14px] text-faint">
        Stroke's MCP panel shows these with your token filled in, and has one-click install for
        Cursor and VS Code.
      </p>
    </div>
  );
}
