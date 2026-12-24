import { useQuery } from "@tanstack/react-query";
import { HeartIcon } from "lucide-react";

import { siteButton } from "#/components/page";
import { SIGNING_GOAL_USD, SIGNING_GOALS, SPONSOR_URL } from "#/lib/sponsors";
import { sponsorStatusQueryOptions } from "#/lib/sponsors/functions";
import { cn } from "#/lib/utils";

export function formatUsd(cents: number) {
  const usd = cents / 100;
  return `$${usd.toLocaleString("en-US", { maximumFractionDigits: usd >= 100 ? 0 : 2 })}`;
}

/** Raised against the yearly signing goal, as a bar with the two goals marked. */
export function SponsorProgress({ className }: { className?: string }) {
  const { data } = useQuery(sponsorStatusQueryOptions());
  const raised = data?.raisedCents ?? 0;
  const goal = SIGNING_GOAL_USD * 100;
  const pct = Math.min(100, (raised / goal) * 100);
  const apple = (SIGNING_GOALS[0].usd / SIGNING_GOAL_USD) * 100;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
          {formatUsd(raised)}
          <span className="ml-2 text-[15px] font-normal tracking-normal text-muted-foreground">
            of ${SIGNING_GOAL_USD} this year
          </span>
        </p>
        <p className="text-[13px] text-muted-foreground tabular-nums">
          {data ? `${data.sponsors} ${data.sponsors === 1 ? "sponsor" : "sponsors"}` : ""}
        </p>
      </div>
      <div
        className="relative mt-4 h-2 overflow-hidden rounded-full bg-ink/[0.08]"
        role="meter"
        aria-label="Raised toward the signing certificates"
        aria-valuemin={0}
        aria-valuemax={SIGNING_GOAL_USD}
        aria-valuenow={Math.round(raised / 100)}
      >
        <div
          className="h-full rounded-full bg-foreground transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute top-0 h-full w-px bg-background"
          style={{ left: `${apple}%` }}
        />
      </div>
      <div className="mt-2 flex text-[12px] text-muted-foreground">
        <span style={{ width: `${apple}%` }}>macOS · ${SIGNING_GOALS[0].usd}</span>
        <span>Windows · ${SIGNING_GOALS[1].usd}</span>
      </div>
    </div>
  );
}

/** The sponsor button: Dodo checkout when the product exists, GitHub Sponsors otherwise. */
export function SponsorButton({
  size = "lg",
  variant,
  label = "Sponsor any amount",
  className,
}: {
  size?: "md" | "lg";
  variant?: "primary" | "secondary";
  label?: string;
  className?: string;
}) {
  const { data } = useQuery(sponsorStatusQueryOptions());
  const href = data?.checkoutUrl ?? SPONSOR_URL;
  return (
    <a
      href={href}
      target={data?.checkoutUrl ? undefined : "_blank"}
      rel="noopener noreferrer"
      className={cn(siteButton({ size, variant }), className)}
    >
      <HeartIcon className="-ml-0.5 size-[18px]" strokeWidth={2} />
      {label}
    </a>
  );
}
