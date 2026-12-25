import { createFileRoute, notFound } from "@tanstack/react-router";

import { SmartDownloadButton } from "#/components/download-button";
import { GuideBody } from "#/components/guide";
import { PageHeader, PageShell } from "#/components/page";
import { faqPage, seo } from "#/lib/seo";
import { topicBySlug } from "#/lib/topics";

export const Route = createFileRoute("/features_/$slug")({
  loader: ({ params }) => {
    if (!topicBySlug(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const t = topicBySlug(params.slug);
    if (!t) return {};
    const path = `/features/${t.slug}`;
    return seo({
      title: `${t.title} · Stroke`,
      description: t.description,
      path,
      breadcrumbs: [
        { name: "Features", path: "/features" },
        { name: t.name, path },
      ],
      schema: [faqPage(t.faq)],
      ...(t.shot && { imageAlt: t.shot.alt }),
    });
  },
  component: TopicPage,
});

function TopicPage() {
  const t = topicBySlug(Route.useParams().slug)!;
  return (
    <PageShell>
      <PageHeader
        align="start"
        title={t.heading}
        sub={t.sub}
        description={t.lede}
        actions={<SmartDownloadButton size="lg" variant="default" alternates={false} />}
      />
      <GuideBody guide={t} asked="Questions" />
    </PageShell>
  );
}
