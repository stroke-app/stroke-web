import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "#/lib/utils";

/** Copies, and says so for a moment. */
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () =>
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    });
  return { copied, copy };
}

/** Copy, then a check in the same place. */
export function CopyMark({ copied, className }: { copied: boolean; className?: string }) {
  const both =
    "absolute inset-0 size-full transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none";
  return (
    <span aria-hidden="true" className={cn("relative block shrink-0", className)}>
      <CopyIcon className={cn(both, copied && "scale-75 opacity-0")} strokeWidth={1.75} />
      <CheckIcon className={cn(both, !copied && "scale-75 opacity-0")} strokeWidth={2.25} />
    </span>
  );
}

/** A copy button for a line that is already on the page. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const { copied, copy } = useCopy(text);
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : label}
      className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CopyMark copied={copied} className="size-4" />
    </button>
  );
}

/** One command as one big button: a click anywhere on it copies. */
export function CopyCommand({ command }: { command: string }) {
  const { copied, copy } = useCopy(command);
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : `Copy: ${command}`}
      className="site-btn site-btn-secondary group inline-flex h-14 max-w-full items-center gap-5 rounded-full pr-6 pl-7 font-mono text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-16 sm:gap-6 sm:pr-7 sm:pl-8 sm:text-[17px]"
    >
      <span className="min-w-0 truncate">{command}</span>
      <CopyMark
        copied={copied}
        className="size-[18px] text-muted-foreground transition-colors duration-150 group-hover:text-foreground"
      />
    </button>
  );
}

/** A quieter way to do the same: what it is, and the line to copy. */
export function CopyLine({ label, text, mono }: { label: string; text: string; mono?: boolean }) {
  const { copied, copy } = useCopy(text);
  return (
    <div className="grid gap-x-8 gap-y-1.5 sm:grid-cols-[11rem_minmax(0,1fr)]">
      <dt className="text-[16px] font-medium">{label}</dt>
      <dd>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : `Copy: ${text}`}
          className="group flex w-full items-start gap-4 rounded-sm text-left text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <span
            className={cn(
              "min-w-0 flex-1 whitespace-pre-line",
              mono
                ? "font-mono text-[13.5px] leading-[1.75] [overflow-wrap:anywhere]"
                : "text-[16px] leading-[1.55]",
            )}
          >
            {text}
          </span>
          <CopyMark
            copied={copied}
            className="mt-1 size-4 text-faint group-hover:text-foreground"
          />
        </button>
      </dd>
    </div>
  );
}
