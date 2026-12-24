import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";

const TOKEN =
  /((?<=^|\s)\/\/[^\n]*|(?<=^|\s)#[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\b(import|from|export|const|default|async|await|return|if|new|null|true|false)\b|(\b\d[\d_]*\b)|\b([A-Za-z_$][\w$]*)(?=\()/gm;
const COLORS = [
  "",
  "text-white/45",
  "text-[#e5c890]",
  "text-[#9fb2f5]",
  "text-[#ef9f76]",
  "text-[#a6d1e6]",
];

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

/** Code on the site's dark panel. With several files, tabs pick one; the panel keeps the height of the longest. */
export function Code({ files, label }: { files: { name: string; code: string }[]; label: string }) {
  const [at, setAt] = useState(0);
  const [copied, setCopied] = useState(false);
  const file = files[at]!;
  const copy = async () => {
    await navigator.clipboard.writeText(file.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <figure className="keep-dark dark overflow-hidden rounded-[24px] bg-[#0b0c0d] text-[#d7d7db]">
      <figcaption className="flex h-12 items-center gap-1 pr-2.5 pl-3">
        {files.length === 1 ? (
          <span className="min-w-0 flex-1 truncate px-2 font-mono text-[12.5px] text-white/60">
            {file.name}
          </span>
        ) : (
          <div
            role="tablist"
            aria-label={label}
            className="flex min-w-0 flex-1 [scrollbar-width:none] gap-0.5 overflow-x-auto"
          >
            {files.map((f, i) => (
              <button
                key={f.name}
                type="button"
                role="tab"
                aria-selected={i === at}
                onClick={() => setAt(i)}
                className="h-8 shrink-0 rounded-lg px-3 text-[13px] text-white/60 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-white/10 aria-selected:text-white"
              >
                {f.name}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={
            copied ? "Copied" : file.name ? `Copy the ${file.name} code` : "Copy the code"
          }
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/60 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
        </button>
      </figcaption>
      <div className="grid overflow-x-auto px-5 pt-2 pb-6 font-mono text-[13px] leading-[1.7]">
        {files.map((f, i) => (
          <pre
            key={f.name}
            aria-hidden={i !== at}
            className={i === at ? "[grid-area:1/1]" : "invisible [grid-area:1/1]"}
          >
            <code>{paint(f.code)}</code>
          </pre>
        ))}
      </div>
    </figure>
  );
}
