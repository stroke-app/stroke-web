import { Link } from "@tanstack/react-router";
import { CheckIcon, MinusIcon } from "lucide-react";

import { SmartDownloadButton } from "#/components/download-button";
import { Cell, CellGrid, Eyebrow, GUTTER, SectionIntro, siteButton } from "#/components/page";
import { SHIPPED_ENGINES } from "#/lib/engines";
import { LICENSE_NAME } from "#/lib/pricing";
import { cn } from "#/lib/utils";

type Plan = {
  name: string;
  price: string;
  suffix: string;
  pitch: string;
  perks: string[];
  cta: React.ReactNode;
  note: React.ReactNode;
  featured?: boolean;
};

function PlanCell({ plan }: { plan: Plan }) {
  return (
    <Cell className={cn("flex flex-col", plan.featured && "bg-card")}>
      <div className="flex h-6 items-center justify-between">
        <h3 className="text-[15px] font-medium tracking-normal">{plan.name}</h3>
        {plan.featured && (
          <span className="text-[12px] font-medium text-muted-foreground">Most people</span>
        )}
      </div>
      <p className="mt-7 flex items-baseline gap-2">
        <span className="text-[3rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
          {plan.price}
        </span>
        <span className="text-[15px] text-muted-foreground">{plan.suffix}</span>
      </p>
      <p className="mt-3 text-[15px] text-muted-foreground">{plan.pitch}</p>
      <div className="mt-8">{plan.cta}</div>
      <p className="mt-3 min-h-10 text-[13px] leading-relaxed text-muted-foreground">{plan.note}</p>
      <ul className="mt-6 space-y-3 border-t border-border pt-6 text-[14px]">
        {plan.perks.map((p) => (
          <li key={p} className="flex items-start gap-3 text-soft">
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={2} />
            {p}
          </li>
        ))}
      </ul>
    </Cell>
  );
}

const COMPARE: {
  label: string;
  app: boolean | string;
  account: boolean | string;
}[] = [
  { label: `All ${SHIPPED_ENGINES.length} databases`, app: true, account: true },
  { label: "SQL editor, grid editing and charts", app: true, account: true },
  { label: "AI chat and the MCP server", app: true, account: true },
  { label: "Backup, restore and Postgres admin", app: true, account: true },
  { label: "Scheduled backups to your own S3", app: true, account: true },
  { label: "End-to-end encrypted sync", app: false, account: true },
  { label: "Scheduled backups to Stroke Cloud", app: false, account: "1 GB" },
  { label: "Shared links and embeds", app: false, account: true },
  { label: "Price", app: "$0", account: "$0" },
];

function Mark({ value }: { value: boolean | string }) {
  if (typeof value === "string") return <span className="text-soft">{value}</span>;
  return value ? (
    <CheckIcon className="size-4 text-foreground" strokeWidth={2} aria-label="Included" />
  ) : (
    <MinusIcon className="size-4 text-faint" strokeWidth={2} aria-label="Not included" />
  );
}

/** Plans, the comparison table and the guarantees: the /pricing page body. */
export function Pricing({ as = "h2" }: { as?: "h1" | "h2" }) {
  const plans: Plan[] = [
    {
      name: "Stroke",
      price: "$0",
      suffix: "forever",
      pitch: "The whole app. No account, no trial, no key.",
      cta: <SmartDownloadButton size="lg" alternates={false} className="w-full" />,
      note: `Open source under ${LICENSE_NAME}. No telemetry.`,
      perks: [
        "Every database and editor feature",
        "On as many computers as you like",
        "Every future update",
      ],
      featured: true,
    },
    {
      name: "Free account",
      price: "$0",
      suffix: "optional",
      pitch: "Sign in only for the things that need a server.",
      cta: (
        <Link
          to="/signup"
          className={cn(siteButton({ variant: "secondary", size: "lg" }), "w-full")}
        >
          Create an account
        </Link>
      ),
      note: "Sign in with Google or GitHub, in the app or here. No card.",
      perks: [
        "End-to-end encrypted sync",
        "Scheduled backups to Stroke Cloud",
        "Shared links and embeds",
      ],
    },
    {
      name: "Sponsor",
      price: "Any",
      suffix: "amount",
      pitch: "Keep Stroke free and the servers running.",
      cta: (
        <Link to="/sponsors" className={cn(siteButton({ variant: "ghost", size: "lg" }), "w-full")}>
          Sponsor Stroke
        </Link>
      ),
      note: "Optional. Sponsors get the same app as everyone else.",
      perks: [
        "Your name on the sponsors page, if you like",
        "Pays for sync, backups and the free AI tier",
        "Funds new engines and features",
      ],
    },
  ];

  return (
    <section id="pricing" className={cn(as === "h2" && "border-t border-border")}>
      <div
        className={cn(
          GUTTER,
          as === "h1" ? "pt-16 pb-14 md:pt-24 md:pb-16" : "pt-20 pb-12 md:pt-28",
        )}
      >
        <SectionIntro eyebrow="Pricing" title="Free. Every feature." as={as} align="center">
          <p>
            Stroke is <strong>free and open source</strong> under {LICENSE_NAME}. No trial, no
            license key, no paid tier and no telemetry. An account is optional and free too.
          </p>
        </SectionIntro>
      </div>

      <CellGrid cols={3}>
        {plans.map((p) => (
          <PlanCell key={p.name} plan={p} />
        ))}
      </CellGrid>

      <div className={cn(GUTTER, "py-16 md:py-20")}>
        <Eyebrow>With and without an account</Eyebrow>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-border text-[13px] text-muted-foreground">
                <th scope="col" className="py-3 pr-4 font-medium">
                  <span className="sr-only">Feature</span>
                </th>
                <th scope="col" className="w-[28%] py-3 font-medium text-foreground">
                  No account
                </th>
                <th scope="col" className="w-[28%] py-3 font-medium">
                  Free account
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((row) => (
                <tr key={row.label} className="border-b border-border">
                  <th scope="row" className="py-3.5 pr-4 font-normal text-soft">
                    {row.label}
                  </th>
                  <td className="py-3.5">
                    <Mark value={row.app} />
                  </td>
                  <td className="py-3.5">
                    <Mark value={row.account} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CellGrid cols={4} className="border-b-0">
        {[
          { t: "No paywall.", b: "Nothing locked, no trial clock, no paid upgrade later." },
          { t: "No telemetry.", b: "The app sends no usage analytics. Check the source." },
          { t: "Bought a license?", b: "Thank you. You're invited to be a Founding Sponsor." },
          { t: "Open source.", b: `${LICENSE_NAME}. Fork it, audit it, build it yourself.` },
        ].map((g) => (
          <Cell key={g.t}>
            <p className="text-[15px] leading-[1.55] text-pretty text-muted-foreground">
              <span className="font-medium text-foreground">{g.t}</span> {g.b}
            </p>
          </Cell>
        ))}
      </CellGrid>
    </section>
  );
}
