import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";

import { NextLinks, PageBody, PageHeader, PageShell, siteButton } from "#/components/page";
import { competitorBySlug, type Competitor, STROKE_FACTS } from "#/lib/competitors";
import { faqPage, seo } from "#/lib/seo";

import { CompareNav, CompareNote, StrokeExtras } from "./index";

export const Route = createFileRoute("/compare/$slug")({
  loader: ({ params }) => {
    if (!competitorBySlug(params.slug)) throw notFound();
    return { slug: params.slug };
  },
  head: ({ params }) => {
    const c = competitorBySlug(params.slug);
    if (!c) return {};
    return seo({
      title: `${c.searchTitle}: ${c.name} vs Stroke, compared`,
      description: `Stroke is a free, open source ${c.searchTitle} for macOS, Windows and Linux, with an AI agent and an MCP server. What each is built on, where it runs, what it costs, and when ${c.name} fits better.`,
      path: `/compare/${c.slug}`,
      breadcrumbs: [
        { name: "Compare", path: "/compare" },
        { name: `Stroke vs ${c.name}`, path: `/compare/${c.slug}` },
      ],
      schema: [faqPage(questions(c))],
    });
  },
  component: VsPage,
});

/** Asked about every client. On the page and in its FAQ schema, from the same facts. */
function questions(c: Competitor) {
  const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  return [
    {
      q: `Is Stroke a good ${c.name} alternative?`,
      a: `Yes, if you want a free, open source client with an AI agent and an MCP server, on macOS, Windows or Linux. It opens ${STROKE_FACTS.opens}. ${c.name} suits ${lower(c.goodFor)}`,
    },
    {
      q: `How much does Stroke cost compared with ${c.name}?`,
      a: `Stroke: ${lower(STROKE_FACTS.pricing)}. ${c.name}: ${lower(c.pricing)}.`,
    },
    {
      q: `Can an AI agent use my database through Stroke?`,
      a: "Yes. Stroke has an agent of its own, and it runs an MCP server that Claude Code, Cursor and Codex can connect to. You set what an agent may do on each connection.",
    },
  ];
}

const ROWS = [
  { label: "Built on", key: "runtime" },
  { label: "Runs on", key: "platforms" },
  { label: "Price", key: "pricing" },
  { label: "Needs first", key: "needs" },
  { label: "Opens", key: "opens" },
] as const;

function VsPage() {
  const { slug } = Route.useLoaderData();
  const c = competitorBySlug(slug)!;
  return (
    <PageShell>
      <PageHeader
        title={`Stroke vs ${c.name}`}
        description={`Both open your databases. Here is how they differ, and when ${c.name} may be the better pick.`}
        actions={
          <Link to="/download" className={siteButton({ size: "lg" })}>
            Try Stroke free
            <ArrowRightIcon className="size-4" />
          </Link>
        }
      />
      <PageBody aside={<CompareNav current={c.slug} />}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[15px] [&_th:first-child]:pl-0">
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="w-36 px-4 py-3"></th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Stroke
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {c.name}
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.filter((r) => c[r.key]).map((r) => (
                <tr key={r.key} className="border-b border-border align-top last:border-0">
                  <th scope="row" className="px-4 py-3 font-medium text-muted-foreground">
                    {r.label}
                  </th>
                  <td className="px-4 py-3">{STROKE_FACTS[r.key]}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c[r.key]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CompareNote />

        <section aria-labelledby="extras" className="mt-14">
          <h2 id="extras" className="text-xl font-semibold tracking-[-0.01em]">
            What Stroke adds
          </h2>
          <StrokeExtras columns={1} className="mt-5" />
        </section>

        <section aria-labelledby="fit" className="mt-14">
          <h2 id="fit" className="text-xl font-semibold tracking-[-0.01em]">
            When {c.name} may suit you better
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-pretty text-foreground/90">
            {c.goodFor}
          </p>
        </section>

        <section aria-labelledby="questions" className="mt-14">
          <h2 id="questions" className="text-xl font-semibold tracking-[-0.01em]">
            Questions
          </h2>
          <dl className="mt-5 space-y-6 text-[15px] leading-relaxed text-pretty">
            {questions(c).map((item) => (
              <div key={item.q}>
                <dt className="font-medium">{item.q}</dt>
                <dd className="mt-1 text-muted-foreground">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <NextLinks>
          <Link to="/compare">All comparisons</Link>
          <Link to="/databases">Supported databases</Link>
          <Link to="/pricing">Pricing</Link>
        </NextLinks>
      </PageBody>
    </PageShell>
  );
}
