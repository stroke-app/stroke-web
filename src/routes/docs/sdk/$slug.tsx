import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { sdkDocHead, SdkDocPage } from "#/components/docs/sdk-doc-page";
import { loadSdkDoc, SDK_DOCS_HOME, sdkDoc } from "#/lib/sdk-docs";

export const Route = createFileRoute("/docs/sdk/$slug")({
  loader: async ({ params }) => {
    if (params.slug === SDK_DOCS_HOME) throw redirect({ to: "/docs/sdk", statusCode: 301 });
    const text = await loadSdkDoc(params.slug);
    if (!text) throw notFound();
    return { slug: params.slug, text };
  },
  head: ({ params }) => {
    const doc = sdkDoc(params.slug);
    return doc ? sdkDocHead(doc) : {};
  },
  component: function SdkDocRoute() {
    const { slug, text } = Route.useLoaderData();
    return <SdkDocPage key={slug} doc={sdkDoc(slug)!} text={text} />;
  },
});
