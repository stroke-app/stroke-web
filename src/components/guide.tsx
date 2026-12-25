import { Link } from "@tanstack/react-router";

import { GUTTER, ProductShot } from "#/components/page";
import { MEASURE, SPLIT, SplitHeading } from "#/components/rows";
import type { Guide } from "#/lib/engine-guides";
import { cn } from "#/lib/utils";

const NEXT =
  "rounded-sm text-[17px] text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

/** What something does, a heading on the left and the words on the right, then questions and what to read next. */
export function GuideBody({ guide, asked }: { guide: Guide; asked: string }) {
  return (
    <>
      {guide.shot && (
        <div className={cn(GUTTER, "pb-6")}>
          <ProductShot {...guide.shot} />
        </div>
      )}
      <div className={cn(GUTTER, "space-y-14 pt-14 md:space-y-20 md:pt-20")}>
        {guide.sections.map((s) => (
          <section key={s.title} className={SPLIT}>
            <SplitHeading className="text-balance">{s.title}</SplitHeading>
            <div
              className={cn(MEASURE, "space-y-5 text-[17px] leading-[1.65] text-pretty text-soft")}
            >
              {s.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {s.code && (
                <pre className="overflow-x-auto rounded-xl bg-ink/[0.04] px-5 py-4 font-mono text-[13.5px] leading-[1.7] text-foreground">
                  <code>{s.code}</code>
                </pre>
              )}
            </div>
          </section>
        ))}
      </div>
      <section className={cn(GUTTER, SPLIT, "pt-24 md:pt-32")}>
        <SplitHeading>{asked}</SplitHeading>
        <dl className={cn(MEASURE, "space-y-9 text-[17px] leading-[1.65] text-pretty")}>
          {guide.faq.map((f) => (
            <div key={f.q}>
              <dt className="font-medium">{f.q}</dt>
              <dd className="mt-2 text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={cn(GUTTER, SPLIT, "pt-24 md:pt-32")}>
        <SplitHeading>Read next</SplitHeading>
        <ul className={cn(MEASURE, "space-y-3")}>
          {guide.next.map((n) => (
            <li key={n.href}>
              {n.href.startsWith("/") ? (
                <Link to={n.href} className={NEXT}>
                  {n.label}
                </Link>
              ) : (
                <a href={n.href} className={NEXT}>
                  {n.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
