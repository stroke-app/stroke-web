import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { ChevronDownIcon } from "lucide-react";
import { useEffect, useRef } from "react";

import { GUTTER, PageShell } from "#/components/page";
import { SDK_DOCS, SDK_DOCS_HOME, SDK_PAGES, sdkDocPath } from "#/lib/sdk-docs";
import { cn } from "#/lib/utils";

/** The frame around the SDK's docs. It stays in place from page to page, so the menu keeps its scroll. */
export const Route = createFileRoute("/docs/sdk")({ component: SdkDocsLayout });

const ITEM =
  "flex h-8 items-center rounded-lg px-2.5 text-[13.5px] outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Menu() {
  return (
    <nav aria-label="Studio SDK docs" className="space-y-6">
      {SDK_DOCS.map(({ group, pages }) => (
        <div key={group}>
          <p className="px-2.5 text-[12.5px] font-medium text-foreground">{group}</p>
          <ul className="mt-1">
            {pages.map((p) => (
              <li key={p.slug}>
                <Link
                  to={sdkDocPath(p.slug)}
                  activeOptions={{ exact: true }}
                  className={ITEM}
                  activeProps={{ className: "bg-ink/[0.07] text-foreground" }}
                  inactiveProps={{
                    className: "text-muted-foreground hover:bg-ink/[0.04] hover:text-foreground",
                  }}
                >
                  {p.short ?? p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div>
        <p className="px-2.5 text-[12.5px] font-medium text-foreground">More</p>
        <ul className="mt-1">
          {[
            { label: "Live demo", to: "/sdk" as const },
            { label: "Desktop app docs", to: "/docs" as const },
          ].map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className={cn(
                  ITEM,
                  "text-muted-foreground hover:bg-ink/[0.04] hover:text-foreground",
                )}
                activeProps={{}}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function SdkDocsLayout() {
  const path = useLocation({ select: (l) => l.pathname.replace(/\/$/, "") });
  const slug = path.split("/")[3] ?? SDK_DOCS_HOME;
  const here = SDK_PAGES.find((p) => p.slug === slug);
  const side = useRef<HTMLDivElement>(null);
  const small = useRef<HTMLDetailsElement>(null);

  // Opened from a link, the menu may have its page further down.
  useEffect(() => {
    const box = side.current;
    const on = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !on) return;
    const top = on.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (top < 0 || top > box.clientHeight - 48) box.scrollTop += top - box.clientHeight / 2;
  }, [path]);
  useEffect(() => {
    if (small.current) small.current.open = false;
  }, [path]);

  return (
    <PageShell>
      <div
        className={cn(
          GUTTER,
          "grid grid-cols-1 gap-8 pt-8 md:pt-12 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14",
        )}
      >
        <details ref={small} className="group rounded-2xl bg-card lg:hidden">
          <summary className="flex h-12 cursor-pointer list-none items-center justify-between rounded-2xl px-4 text-[15px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            {here?.short ?? here?.title ?? "Studio SDK docs"}
            <ChevronDownIcon className="size-4 text-muted-foreground group-open:rotate-180" />
          </summary>
          <div className="px-1.5 pt-2 pb-4">
            <Menu />
          </div>
        </details>
        <aside className="hidden lg:block">
          <div
            ref={side}
            className="sticky top-20 -ml-2.5 max-h-[calc(100dvh-6rem)] [scrollbar-width:none] overflow-y-auto overscroll-contain pt-1 pb-8"
          >
            <Menu />
          </div>
        </aside>
        <Outlet />
      </div>
    </PageShell>
  );
}
