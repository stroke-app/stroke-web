import { createFileRoute, Link } from "@tanstack/react-router";

import { LEGAL_DOCS } from "#/components/legal";
import { GUTTER, PageHeader, PageShell } from "#/components/page";
import { REPO_URL, seo } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/legal")({
  head: () =>
    seo({
      title: "Legal · Stroke database client",
      description: "Stroke's Privacy Policy, Terms of Service and Security policy, in one place.",
      path: "/legal",
      breadcrumbs: [{ name: "Legal", path: "/legal" }],
    }),
  component: LegalIndex,
});

const ITEM =
  "group block text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.035em] md:text-[2.25rem]";

/** The documents as large links, and the license the code is under. */
function LegalIndex() {
  return (
    <PageShell>
      <PageHeader
        align="start"
        title="Legal"
        description="What Stroke does with your data, what you agree to, and what you may do with the code."
      />
      <ul className={cn(GUTTER, "space-y-10 pt-4 pb-32")}>
        {LEGAL_DOCS.map((doc) => (
          <li key={doc.to}>
            <Link to={doc.to} className={ITEM}>
              <span className="decoration-2 underline-offset-[6px] group-hover:underline">
                {doc.label}
              </span>
              <Blurb>{doc.blurb}</Blurb>
            </Link>
          </li>
        ))}
        <li>
          <a
            href={`${REPO_URL}/blob/HEAD/LICENSE`}
            target="_blank"
            rel="noopener noreferrer"
            className={ITEM}
          >
            <span className="decoration-2 underline-offset-[6px] group-hover:underline">
              License
            </span>
            <Blurb>Apache-2.0. Use, change and share the code, on GitHub.</Blurb>
          </a>
        </li>
      </ul>
    </PageShell>
  );
}

function Blurb({ children }: { children: React.ReactNode }) {
  return (
    <span className="mt-2 block text-[17px] leading-[1.5] font-normal tracking-normal text-muted-foreground">
      {children}
    </span>
  );
}
