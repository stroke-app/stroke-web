import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Code } from "#/components/sdk/code";
import { cn } from "#/lib/utils";

/**
 * Draws a docs page from Markdown: headings with anchors, lists, tables, and
 * code. Code blocks in a row that have `tab="npm"` become one block with tabs,
 * and `file="studio.ts"` puts a name over a block. It renders React elements,
 * so nothing in the text can become HTML.
 */
export function Doc({ text }: { text: string }) {
  return (
    <div className="text-[15.5px] leading-[1.7] text-pretty text-soft [&>*:first-child]:mt-0">
      {blocks(text)}
    </div>
  );
}

const plain = (text: string) => text.replaceAll(/[`*]/g, "").replaceAll(/\]\([^)]*\)|\[/g, "");

const slugOf = (text: string) =>
  plain(text)
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");

/** The sections of a page, for the list next to it. */
export function headingsOf(text: string) {
  return [...text.replaceAll(/```[\s\S]*?```/g, "").matchAll(/^## (.+)$/gm)].map((m) => ({
    label: plain(m[1]!),
    hash: slugOf(m[1]!),
  }));
}

const LINK =
  "text-foreground underline decoration-ink/25 underline-offset-[3px] transition-colors hover:decoration-ink/70";

const INLINE = /`([^`]+)`|\*\*((?:`[^`]+`|[^*])+)\*\*|\[([^\]]+)\]\(([^\s)]+)\)/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [all, code, strong, label, href] = m;
    if (code) {
      out.push(
        <code
          key={m.index}
          className={cn(
            "rounded-[5px] bg-ink/[0.06] box-decoration-clone px-[0.35em] py-[0.1em] font-mono text-[0.86em] text-foreground",
            code.length < 30 ? "whitespace-nowrap" : "[overflow-wrap:anywhere]",
          )}
        >
          {code}
        </code>,
      );
    } else if (strong) {
      out.push(
        <strong key={m.index} className="font-[560] text-foreground">
          {inline(strong)}
        </strong>,
      );
    } else if (href!.startsWith("/")) {
      out.push(
        <Link key={m.index} to={href} className={LINK}>
          {inline(label!)}
        </Link>,
      );
    } else {
      out.push(
        <a key={m.index} href={href} className={LINK}>
          {inline(label!)}
        </a>,
      );
    }
    last = m.index + all.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (row: string) =>
  row
    .trim()
    .replaceAll(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

function Table({ rows }: { rows: string[] }) {
  const [head, , ...body] = rows.map(cells);
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[14px] leading-[1.6]">
        <thead className={head!.some(Boolean) ? undefined : "sr-only"}>
          <tr>
            {head!.map((h, i) => (
              <th
                key={i}
                scope="col"
                className="pr-6 pb-2 text-[13px] font-medium text-muted-foreground last:pr-0"
              >
                {h || (i ? "Meaning" : "Name")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {row.map((c, i) => (
                <td
                  key={i}
                  className={cn("py-1.5 pr-6 align-top last:pr-0", i === 0 && "min-w-32")}
                >
                  {inline(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const FENCE = /^```(\w*)(?: (tab|file)="([^"]*)")?\s*$/;
const ITEM = /^(?:[-*]|\d+\.) /;

function blocks(text: string): ReactNode[] {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let i = 0;

  const while_ = (test: (line: string) => boolean) => {
    const from = i;
    while (i < lines.length && test(lines[i]!)) i++;
    return lines.slice(from, i);
  };
  const fence = () => {
    const [, , kind, name = ""] = FENCE.exec(lines[i++]!)!;
    const code = while_((l) => l !== "```").join("\n");
    i++;
    return { kind, name, code };
  };

  while (i < lines.length) {
    const line = lines[i]!;
    const key = i;
    if (!line.trim()) {
      i++;
    } else if (FENCE.test(line)) {
      const files = [fence()];
      // The tabs that follow belong to this one.
      while (files[0]!.kind === "tab") {
        const next = lines.findIndex((l, n) => n >= i && l.trim());
        if (next < 0 || FENCE.exec(lines[next]!)?.[2] !== "tab") break;
        i = next;
        files.push(fence());
      }
      out.push(
        <div key={key} className="mt-5">
          <Code label="Pick one" files={files} />
        </div>,
      );
    } else if (line.startsWith("#")) {
      const [, marks, title] = /^(#+) (.+)$/.exec(line)!;
      const id = slugOf(title!);
      const Heading = marks!.length > 2 ? "h3" : "h2";
      out.push(
        <Heading
          key={key}
          id={id}
          className={cn(
            "group scroll-mt-24 tracking-[-0.02em] text-foreground",
            Heading === "h2" ? "mt-12 text-[1.4rem]" : "mt-8 text-[1.1rem]",
          )}
        >
          <a href={`#${id}`} className="outline-none focus-visible:underline">
            {inline(title!)}
            <span
              aria-hidden="true"
              className="ml-2 text-faint opacity-0 transition-opacity duration-150 group-hover:opacity-100"
            >
              #
            </span>
          </a>
        </Heading>,
      );
      i++;
    } else if (line.startsWith("|")) {
      out.push(<Table key={key} rows={while_((l) => l.startsWith("|"))} />);
    } else if (ITEM.test(line)) {
      const List = /^\d/.test(line) ? "ol" : "ul";
      out.push(
        <List
          key={key}
          className={cn(
            "mt-4 space-y-2 pl-5 marker:text-faint",
            List === "ol" ? "list-decimal" : "list-disc",
          )}
        >
          {while_((l) => ITEM.test(l)).map((l, n) => (
            <li key={n} className="pl-1">
              {inline(l.replace(ITEM, ""))}
            </li>
          ))}
        </List>,
      );
    } else {
      out.push(
        <p key={key} className="mt-4">
          {inline(while_((l) => !!l.trim() && !/^(```|#|\|)/.test(l) && !ITEM.test(l)).join(" "))}
        </p>,
      );
    }
  }
  return out;
}
