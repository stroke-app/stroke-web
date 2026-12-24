import { useState } from "react";

import { CopyMark, useCopy } from "#/components/copy-command";
import { cn } from "#/lib/utils";

const TOKEN =
  /((?<=^|\s)\/\/[^\n]*|(?<=^|\s)#[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\b(import|from|export|const|default|async|await|return|if|new|null|true|false)\b|(\b\d[\d_]*\b)|\b([A-Za-z_$][\w$]*)(?=\()/gm;
// comment, string, keyword, number, call: the colors are tokens in styles.css.
const COLORS = [
  "",
  "text-[var(--code-comment)]",
  "text-[var(--code-string)]",
  "text-[var(--code-word)]",
  "text-[var(--code-number)]",
  "text-[var(--code-call)]",
];
/** A command to type, by the program it starts with. */
const COMMAND =
  /^(npm|npx|pnpm|bun|bunx|yarn|deno|node|claude|codex|curl|mkdir|docker|wrangler|sh)\s/;

function paint(code: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const kind = m.findIndex((g, i) => i > 0 && g !== undefined);
    out.push(
      <span key={m.index} className={COLORS[kind]}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

/** Commands get a prompt, which can't be selected and isn't copied. A long one wraps. */
function shell(code: string) {
  return code.split("\n").map((line, i) => (
    <span key={i} className="flex gap-3 [overflow-wrap:anywhere] whitespace-pre-wrap">
      {COMMAND.test(line) && (
        <span aria-hidden="true" className="text-faint select-none">
          $
        </span>
      )}
      <span className="min-w-0">
        {line.trimStart().startsWith("#") ? paint(line) : line || " "}
      </span>
    </span>
  ));
}

const linesOf = (code: string) => code.split("\n").length;

/**
 * Code on one soft surface, with the copy button on its first line. A file's
 * name, or tabs when there are several, sit above it as plain text. The
 * surface keeps the height of the longest, so picking a tab moves nothing,
 * unless that would leave a short one in a mostly empty box.
 */
export function Code({ files, label }: { files: { name: string; code: string }[]; label: string }) {
  const [at, setAt] = useState(0);
  const file = files[at]!;
  const { copied, copy } = useCopy(file.code);
  const lines = files.map((f) => linesOf(f.code));
  const keep = Math.max(...lines) - Math.min(...lines) <= 4;
  return (
    <figure className="min-w-0">
      {files.length === 1 ? (
        file.name && (
          <figcaption className="pb-3 font-mono text-[13px] text-muted-foreground">
            {file.name}
          </figcaption>
        )
      ) : (
        <div role="tablist" aria-label={label} className="flex flex-wrap gap-x-6 gap-y-1 pb-3">
          {files.map((f, i) => (
            <button
              key={f.name}
              type="button"
              role="tab"
              aria-selected={i === at}
              onClick={() => setAt(i)}
              className="rounded-sm py-1 text-[15px] font-medium text-faint transition-colors duration-150 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring aria-selected:text-foreground"
            >
              {f.name}
            </button>
          ))}
        </div>
      )}
      <div className="site-code group relative">
        <div className="grid overflow-x-auto [mask-image:linear-gradient(to_right,black_calc(100%-76px),transparent_calc(100%-52px))] py-5 pr-20 pl-6">
          {files.map((f, i) => (
            <pre
              key={f.name}
              aria-hidden={i !== at}
              className={cn("min-w-0 [grid-area:1/1]", i !== at && (keep ? "invisible" : "hidden"))}
            >
              <code>{COMMAND.test(f.code) ? shell(f.code) : paint(f.code)}</code>
            </pre>
          ))}
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : file.name ? `Copy: ${file.name}` : "Copy the code"}
          className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full text-muted-foreground transition-[color,scale] duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94]"
        >
          <CopyMark copied={copied} className="size-[17px]" />
        </button>
      </div>
    </figure>
  );
}
