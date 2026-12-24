import { createFileRoute } from "@tanstack/react-router";

import { sdkDocHead, SdkDocPage } from "#/components/docs/sdk-doc-page";
import { loadSdkDoc, SDK_DOCS_HOME, sdkDoc } from "#/lib/sdk-docs";

export const Route = createFileRoute("/docs/sdk/")({
  loader: async () => ({ text: (await loadSdkDoc(SDK_DOCS_HOME))! }),
  head: () => sdkDocHead(sdkDoc(SDK_DOCS_HOME)!),
  component: function SdkDocsHome() {
    const { text } = Route.useLoaderData();
    return <SdkDocPage doc={sdkDoc(SDK_DOCS_HOME)!} text={text} />;
  },
});
