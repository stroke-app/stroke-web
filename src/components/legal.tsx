import { Link } from "@tanstack/react-router";
import { Children, isValidElement } from "react";

import { Lead, PageShell, WRAP } from "#/components/page";
import { REPO_URL } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const SUPPORT_EMAIL = "support@stroke.click";

export const LEGAL_DOCS = [
  {
    to: "/privacy",
    label: "Privacy Policy",
    blurb: "What stays on your device, what reaches us, and your choices.",
  },
  {
    to: "/terms",
    label: "Terms of Service",
    blurb: "What you agree to when you use the account, the website and the app.",
  },
  {
    to: "/security",
    label: "Security",
    blurb: "How Stroke protects your data and how to report a vulnerability.",
  },
] as const;

interface Highlight {
  title: string;
  body: string;
}

interface LegalPageProps {
  title: string;
  updated: string;
  intro: string;
  /** The page at a glance: short points before the full text. */
  highlights?: Highlight[];
  children: React.ReactNode;
}

function sectionId(number: string) {
  return `section-${number.replaceAll(/[^0-9a-z]+/gi, "")}`;
}

/** Heading on the left, text on the right: the row every part of the page uses. */
const ROW = "grid gap-x-16 gap-y-4 lg:grid-cols-[16rem_minmax(0,42rem)]";

export function LegalPage({ title, updated, intro, highlights, children }: LegalPageProps) {
  // The contents come straight from the LegalSection children, so a new
  // section shows up there without a second list to keep in sync.
  const sections = Children.toArray(children).flatMap((child) =>
    isValidElement<{ number: string; title: string }>(child) && child.type === LegalSection
      ? [{ ...child.props, id: sectionId(child.props.number) }]
      : [],
  );

  return (
    <PageShell>
      <article className={cn(WRAP, "pt-16 pb-28 md:pt-24")}>
        <nav aria-label="Legal documents" className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          {LEGAL_DOCS.map((doc) => (
            <Link
              key={doc.to}
              to={doc.to}
              className="transition-colors duration-150"
              activeProps={{ className: "text-foreground" }}
              inactiveProps={{ className: "text-faint hover:text-foreground" }}
            >
              {doc.label}
            </Link>
          ))}
        </nav>

        <h1 className="mt-8 text-[2.75rem] tracking-[-0.045em] text-balance sm:text-[3.5rem] md:text-[4.5rem]">
          {title}
        </h1>
        <p className="mt-6 max-w-[46rem] text-[18px] leading-[1.55] text-pretty text-muted-foreground md:text-[21px]">
          {intro}
        </p>
        <p className="mt-5 text-[14px] text-faint">
          Last updated <time>{updated}</time>
        </p>

        {highlights && (
          <section aria-labelledby="short" className={cn(ROW, "mt-20 md:mt-24")}>
            <h2 id="short" className="text-[1.25rem] tracking-[-0.025em]">
              The short version
            </h2>
            <div className="space-y-3 text-[17px] leading-[1.6]">
              {highlights.map((h) => (
                <Lead key={h.title} lead={`${h.title}.`}>
                  {h.body}
                </Lead>
              ))}
            </div>
          </section>
        )}

        <nav aria-labelledby="contents" className={cn(ROW, "mt-16")}>
          <h2 id="contents" className="text-[1.25rem] tracking-[-0.025em]">
            Contents
          </h2>
          <ol className="gap-x-10 text-[16px] sm:columns-2">
            {sections.map((s) => (
              <li key={s.id} className="break-inside-avoid pb-2">
                <a
                  href={`#${s.id}`}
                  className="flex gap-3 text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  <span className="w-5 shrink-0 text-faint tabular-nums">{Number(s.number)}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-24 space-y-16 md:mt-32 md:space-y-20">
          {children}
          <Contact />
        </div>
      </article>
    </PageShell>
  );
}

function Contact() {
  return (
    <section className={ROW}>
      <h2 className="text-[1.25rem] leading-[1.25] tracking-[-0.025em]">Questions</h2>
      <p className="text-[16px] leading-[1.7] text-pretty text-muted-foreground">
        Write to{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className={LEGAL_LINK}>
          {SUPPORT_EMAIL}
        </a>{" "}
        and a person reads it. For privacy requests, say what you need: a copy of your data, a
        correction, or deletion. For anything else, you can also{" "}
        <a
          href={`${REPO_URL}/issues`}
          target="_blank"
          rel="noopener noreferrer"
          className={LEGAL_LINK}
        >
          open an issue
        </a>
        .
      </p>
    </section>
  );
}

const LEGAL_LINK =
  "text-foreground underline decoration-ink/25 underline-offset-4 transition-colors duration-150 hover:decoration-ink";

export function LegalSection({
  number,
  title,
  summary,
  children,
}: {
  number: string;
  title: string;
  /** One plain sentence shown before the full text. */
  summary?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={sectionId(number)} className={cn(ROW, "scroll-mt-24")}>
      <h2 className="self-start text-[1.25rem] leading-[1.25] tracking-[-0.025em] lg:sticky lg:top-24">
        <span className="mr-2 font-normal text-faint tabular-nums">{Number(number)}</span>
        {title}
      </h2>
      <div className="min-w-0">
        {summary && (
          <p className="mb-5 text-[18px] leading-[1.5] text-pretty text-foreground">{summary}</p>
        )}
        <div className="space-y-4 text-[16px] leading-[1.7] text-pretty text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:decoration-ink/25 [&_a]:underline-offset-4 [&_a]:transition-colors [&_a:hover]:decoration-ink [&_strong]:font-medium [&_strong]:text-foreground">
          {children}
        </div>
      </div>
    </section>
  );
}

export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="relative pl-5">
          <span
            className="absolute top-[0.78em] left-1 size-[5px] rounded-full bg-ink/25"
            aria-hidden="true"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
