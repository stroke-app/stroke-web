import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { Doc, headingsOf } from "#/components/docs/doc";
import { SDK_DOCS, SDK_DOCS_HOME, SDK_PAGES, type SdkDoc, sdkDocPath } from "#/lib/sdk-docs";
import { ORGANIZATION, seo, techArticle } from "#/lib/seo";

/** What the page is about to somebody who has not heard of the SDK. */
function searchTitle(doc: SdkDoc) {
  const group = SDK_DOCS.find((g) => g.pages.includes(doc))?.group;
  if (group === "Frameworks") return `Add a database admin studio to ${doc.short ?? doc.title}`;
  if (group === "Databases" && doc.slug !== "databases")
    return `Embed a database studio for ${doc.title}`;
  if (group === "ORMs") return `A database studio for ${doc.title}`;
  return `${doc.title}: Studio SDK docs`;
}

/** The head of a page, the same for the first one and the rest. */
export function sdkDocHead(doc: SdkDoc) {
  const path = sdkDocPath(doc.slug);
  const title =
    doc.slug === SDK_DOCS_HOME ? "Studio SDK docs · Stroke" : `${searchTitle(doc)} · Stroke`;
  const description =
    doc.description.length < 90
      ? `${doc.description} stroke-studio is a free, open source database studio you mount in your own app.`
      : doc.description;
  return seo({
    title,
    description,
    path,
    ogType: "article",
    alternateMarkdown: `/docs/sdk/${doc.slug}.md`,
    breadcrumbs: [
      { name: "Docs", path: "/docs" },
      { name: "Studio SDK", path: "/docs/sdk" },
      ...(doc.slug === SDK_DOCS_HOME ? [] : [{ name: doc.title, path }]),
    ],
    schema: [
      techArticle({
        headline: doc.title,
        description,
        path,
        keywords: `stroke-studio, database studio SDK, ${doc.title}, database reference, MCP`,
      }),
      ORGANIZATION,
    ],
  });
}

const STEP =
  "group flex items-center gap-2 text-[15px] font-medium text-foreground outline-none hover:underline hover:underline-offset-4 focus-visible:underline";

export function SdkDocPage({ doc, text }: { doc: SdkDoc; text: string }) {
  const at = SDK_PAGES.indexOf(doc);
  const [before, after] = [SDK_PAGES[at - 1], SDK_PAGES[at + 1]];
  const headings = headingsOf(text);
  return (
    <div className="grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_11rem]">
      <article className="min-w-0">
        <h1 className="text-[2.1rem] leading-[1.1] tracking-[-0.035em] text-balance md:text-[2.6rem]">
          {doc.title}
        </h1>
        <p className="mt-4 text-[17px] leading-[1.55] text-pretty text-muted-foreground">
          {doc.description}
        </p>
        <div className="mt-8">
          <Doc text={text} />
        </div>
        <nav aria-label="Next pages" className="mt-16 flex justify-between gap-6">
          {before ? (
            <Link to={sdkDocPath(before.slug)} className={STEP}>
              <ArrowLeftIcon className="size-4 text-muted-foreground" />
              {before.short ?? before.title}
            </Link>
          ) : (
            <span />
          )}
          {after && (
            <Link to={sdkDocPath(after.slug)} className={STEP}>
              {after.short ?? after.title}
              <ArrowRightIcon className="size-4 text-muted-foreground" />
            </Link>
          )}
        </nav>
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-24 text-[13px]">
          {headings.length > 1 && (
            <nav aria-label="On this page">
              <p className="font-medium text-foreground">On this page</p>
              <ul className="mt-2.5 space-y-2">
                {headings.map((h) => (
                  <li key={h.hash}>
                    <a
                      href={`#${h.hash}`}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {h.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <a
            href={`/docs/sdk/${doc.slug}.md`}
            rel="alternate nofollow"
            type="text/markdown"
            className="mt-6 block text-muted-foreground transition-colors hover:text-foreground"
          >
            View as Markdown
          </a>
        </div>
      </aside>
    </div>
  );
}
