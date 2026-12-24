import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";

import { GUTTER, Lead, PageHeader, PageShell } from "#/components/page";
import { SponsorButton, SponsorProgress } from "#/components/sponsor-goal";
import { seo } from "#/lib/seo";
import {
  SIGNING_GOAL_USD,
  SIGNING_GOALS,
  SPONSOR_MAILTO,
  SPONSOR_URL,
  SPONSORS,
} from "#/lib/sponsors";
import { foundingSponsorsQueryOptions, sponsorStatusQueryOptions } from "#/lib/sponsors/functions";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/sponsors")({
  validateSearch: z.object({ thanks: z.string().optional() }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(sponsorStatusQueryOptions()),
      context.queryClient.ensureQueryData(foundingSponsorsQueryOptions()),
    ]).catch(() => null),
  head: () =>
    seo({
      title: "Sponsor Stroke · Help sign it for macOS and Windows",
      description:
        "Stroke is free and built by one developer. Give any amount to support it; it goes to the Apple and Windows signing certificates first.",
      path: "/sponsors",
      breadcrumbs: [{ name: "Sponsors", path: "/sponsors" }],
    }),
  component: SponsorsPage,
});

const TEXT_LINK =
  "text-[var(--link)] underline decoration-ink/25 underline-offset-4 transition-colors duration-150 hover:decoration-ink";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-[1.5rem] tracking-[-0.03em]">{title}</h2>
      <div className="mt-5 text-[16px] leading-[1.55] text-pretty text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

/** People by logo or name, each with its link. */
function Names({ people }: { people: { name: string; url?: string | null; logo?: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-8 gap-y-4 text-foreground">
      {people.map((p, i) => {
        const shown = p.logo ? <img src={p.logo} alt={p.name} className="max-h-10" /> : p.name;
        return (
          <li key={`${p.name}-${i}`}>
            {p.url ? (
              <a
                href={p.url}
                target="_blank"
                rel="noopener sponsored nofollow"
                className="transition-opacity duration-150 hover:opacity-70"
              >
                {shown}
              </a>
            ) : (
              shown
            )}
          </li>
        );
      })}
    </ul>
  );
}

function SponsorsPage() {
  const { thanks } = Route.useSearch();
  const { data: founding = [] } = useQuery(foundingSponsorsQueryOptions());
  return (
    <PageShell>
      <PageHeader
        title="Stroke is free. Sponsors keep it going."
        description="I build Stroke on my own, and there is nothing to buy. If it is useful to you and you want to support me, any amount helps."
        actions={<SponsorButton />}
      >
        {thanks && (
          <p role="status" className="mt-8 max-w-xl text-[16px] text-muted-foreground">
            <span className="font-medium text-foreground">Thank you.</span> It can take a minute to
            show below.
          </p>
        )}
      </PageHeader>

      <div className={cn(GUTTER, "mx-auto max-w-[46rem] space-y-16")}>
        <Block title="What it pays for">
          <SponsorProgress />
          <p className="mt-8">
            Right now macOS and Windows warn people when they install Stroke, because it isn't
            signed. Two certificates fix that, and they cost ${SIGNING_GOAL_USD} a year.
          </p>
          <div className="mt-4 space-y-4">
            {SIGNING_GOALS.map((g) => (
              <Lead key={g.id} lead={`${g.title}, $${g.usd} a year.`}>
                {g.body}
              </Lead>
            ))}
          </div>
          <p className="mt-4">Anything above that pays for build machines and new databases.</p>
        </Block>

        {SPONSORS.length > 0 && (
          <Block title="Sponsors">
            <Names people={SPONSORS} />
          </Block>
        )}

        {founding.length > 0 && (
          <Block title="Founding sponsors">
            <p className="mb-5">They bought Stroke before it was free.</p>
            <Names people={founding} />
          </Block>
        )}

        <Block title="For companies">
          <p>
            Your logo goes on every page of this site, with a link.{" "}
            <a href={SPONSOR_MAILTO} className={TEXT_LINK}>
              Email me
            </a>{" "}
            about that, or if you need an invoice. You can also sponsor through{" "}
            <a href={SPONSOR_URL} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
              GitHub
            </a>
            .
          </p>
        </Block>
      </div>
    </PageShell>
  );
}
