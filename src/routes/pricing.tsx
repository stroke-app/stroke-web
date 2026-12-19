import { createFileRoute } from "@tanstack/react-router";

import { Faq, Pricing } from "#/components/landing-page";
import { PageShell } from "#/components/page";
import { FAQ_ITEMS } from "#/lib/faq";
import { faqPage, seo, softwareApplication } from "#/lib/seo";

export const Route = createFileRoute("/pricing")({
  head: () =>
    seo({
      title: "Pricing · Stroke",
      description:
        "Stroke is free and open source under Apache-2.0: every feature, no trial, no license key and no telemetry. A free account adds sync, cloud backups and shared links.",
      path: "/pricing",
      breadcrumbs: [{ name: "Pricing", path: "/pricing" }],
      schema: [
        softwareApplication({
          path: "/pricing",
          description:
            "Stroke, a free and open source database client for macOS, Windows and Linux.",
        }),
        faqPage(FAQ_ITEMS),
      ],
    }),
  component: PricingPage,
});

function PricingPage() {
  return (
    <PageShell>
      <Pricing as="h1" />
      <Faq />
    </PageShell>
  );
}
