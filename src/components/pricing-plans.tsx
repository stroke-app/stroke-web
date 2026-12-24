import { SmartDownloadButton } from "#/components/download-button";
import { GUTTER, Lead, PageHeader } from "#/components/page";
import { SponsorButton } from "#/components/sponsor-goal";
import { SHIPPED_ENGINES } from "#/lib/engines";
import { cn } from "#/lib/utils";

const PARTS = [
  {
    title: "Without an account",
    points: [
      {
        lead: "The whole app.",
        body: `All ${SHIPPED_ENGINES.length} databases, the SQL editor, charts, AI chat and the MCP server.`,
      },
      { lead: "Every computer you have.", body: "Install it anywhere, and get every update." },
      {
        lead: "Your own backups.",
        body: "Back up and restore by hand, or on a schedule to your own S3.",
      },
    ],
  },
  {
    title: "With a free account",
    points: [
      {
        lead: "Sync.",
        body: "Connections and settings on all your computers, end-to-end encrypted.",
      },
      { lead: "Cloud backups.", body: "Scheduled, with 1 GB of space on Stroke Cloud." },
      { lead: "Shared links.", body: "Send rows, a chart or a schema, or embed them in a page." },
    ],
  },
];

/** The /pricing page: that there is no price, and what an account adds. */
export function Pricing() {
  return (
    <>
      <PageHeader
        title="There is no pricing. Stroke is free."
        description="Every feature is included. If you still want to support me, please consider sponsoring."
        actions={
          <>
            <SmartDownloadButton size="lg" alternates={false} />
            <SponsorButton variant="secondary" label="Sponsor me" />
          </>
        }
      />
      <div
        className={cn(GUTTER, "mx-auto grid max-w-[60rem] gap-x-16 gap-y-14 pt-6 md:grid-cols-2")}
      >
        {PARTS.map((part) => (
          <section key={part.title}>
            <h2 className="text-[1.5rem] tracking-[-0.03em]">{part.title}</h2>
            <div className="mt-5 space-y-4 text-[16px] leading-[1.55]">
              {part.points.map((p) => (
                <Lead key={p.lead} lead={p.lead}>
                  {p.body}
                </Lead>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
