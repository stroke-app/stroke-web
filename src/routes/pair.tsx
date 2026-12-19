import { createFileRoute } from "@tanstack/react-router";
import { ServerIcon } from "lucide-react";
import { useSyncExternalStore } from "react";

import { SITE, siteButton } from "#/components/page";
import { StrokeIcon } from "#/components/stroke-icon";
import { PHONE_APP_URL } from "#/lib/mobile/links";
import { noIndex } from "#/lib/seo";
import { cn } from "#/lib/utils";

/**
 * GET /pair: where a Stroke Pair link lands when it's opened in a browser
 * instead of scanned by the phone app. The pairing itself (relay room and
 * key) is in the #fragment, which never reaches this server; the page only
 * reads the host's name from it to say what it would pair with.
 */
export const Route = createFileRoute("/pair")({
  head: () => ({ meta: [{ title: "Pair your phone · Stroke" }, ...noIndex().meta] }),
  component: PairPage,
});

const noSubscribe = () => () => {};
const readHash = () => window.location.hash;

function PairPage() {
  const hash = useSyncExternalStore(noSubscribe, readHash, () => "");
  const params = new URLSearchParams(hash.slice(1));
  const name = params.get("name")?.slice(0, 80);
  const valid = params.has("room") && params.has("key");

  return (
    <div className={cn(SITE, "flex min-h-svh flex-col")}>
      <main className="flex flex-1 items-center justify-center px-6 pt-16 pb-24">
        <div className="flex w-full max-w-[360px] flex-col items-center text-center">
          <StrokeIcon className="size-10" alt="" />
          <h1 className="mt-7 text-[2.25rem]">
            {valid ? "Scan it with Stroke" : "Link not valid"}
          </h1>
          <p className="mt-2.5 text-[15px] leading-normal text-pretty text-muted-foreground">
            {valid
              ? "This link pairs the Stroke phone app with a machine that has your databases. Open the app, choose Scan a QR code, and scan the code shown next to this link."
              : "This pairing link is incomplete. Run strokedb pair again, or open Phone access in the Stroke app, and scan the new code."}
          </p>
          {valid && name && (
            <span className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full bg-ink/[0.05] px-3 py-1.5 text-[13px] text-soft">
              <ServerIcon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">{name}</span>
            </span>
          )}
          <a
            href={PHONE_APP_URL}
            className={cn(siteButton({ variant: "secondary", size: "lg" }), "mt-8 w-full text-sm")}
          >
            Get the Android app
          </a>
        </div>
      </main>
    </div>
  );
}
