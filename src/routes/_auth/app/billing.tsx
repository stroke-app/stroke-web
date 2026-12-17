import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  Building2Icon,
  CheckIcon,
  ClockIcon,
  KeyRoundIcon,
  Loader2Icon,
  XIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { appButton } from "#/components/app-ui";
import { SmartDownloadButton } from "#/components/download-button";
import { LicensePanel } from "#/components/license-panel";
import {
  $recoverLicense,
  billingQueryOptions,
  enterpriseQueryOptions,
  licenseQueryOptions,
} from "#/lib/billing/functions";
import { accountDevicesQueryOptions } from "#/lib/desktop/functions";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/_auth/app/billing")({
  loader: ({ context }) => {
    context.queryClient.prefetchQuery(billingQueryOptions());
    context.queryClient.prefetchQuery(licenseQueryOptions());
    context.queryClient.prefetchQuery(enterpriseQueryOptions());
    context.queryClient.prefetchQuery(accountDevicesQueryOptions());
  },
  component: BillingPage,
});

// The paid/active status color, the only color on these pages.
const ACTIVE_PILL =
  "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
const TEXT_LINK =
  "text-soft underline decoration-foreground/25 underline-offset-[3px] transition-colors hover:text-foreground hover:decoration-foreground/60";

function BillingPage() {
  const location = useLocation();
  const search = new URLSearchParams(location.search);
  // Dodo appends its own status to our return URL; success=true only means
  // "came back from checkout", not "the payment went through".
  const returnedStatus = search.get("status");
  const paymentFailed = returnedStatus === "failed" || returnedStatus === "cancelled";
  const success = search.get("success") === "true" && !paymentFailed;
  const queryClient = useQueryClient();

  const { data: license } = useQuery(licenseQueryOptions());
  const { data: enterprise } = useQuery(enterpriseQueryOptions());

  const [pollExpired, setPollExpired] = useState(false);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!success || license) return;

    let attempts = 0;

    const id = setInterval(async () => {
      attempts++;
      await queryClient.refetchQueries({ queryKey: ["billing"] });

      if (attempts === 1 || attempts === 5 || attempts === 10) {
        try {
          await $recoverLicense({ data: {} });
          await queryClient.refetchQueries({ queryKey: ["billing"] });
        } catch {
          // keep polling
        }
      }

      if (attempts >= 15) {
        clearInterval(id);
        setPollExpired(true);
      }
    }, 2000);

    return () => clearInterval(id);
  }, [success, license, queryClient]);

  async function handleManualRefresh() {
    setRecovering(true);
    try {
      await $recoverLicense({ data: {} });
      await queryClient.refetchQueries({ queryKey: ["billing"] });
      setPollExpired(false);
    } catch {
      // ignore
    } finally {
      setRecovering(false);
    }
  }

  // ── Failed or cancelled payment ───────────────────────────────────────────
  if (paymentFailed) {
    const cancelled = returnedStatus === "cancelled";
    return (
      <div>
        <StatusMark tone="danger">
          <XIcon className="size-4" strokeWidth={2.25} />
        </StatusMark>
        <PageTitle title={cancelled ? "Payment cancelled" : "Payment failed"} className="mt-6">
          {cancelled
            ? "You cancelled the checkout before it completed."
            : "Your bank or card declined the payment."}{" "}
          You haven't been charged and no license was issued.
        </PageTitle>

        <p className="mt-8 max-w-xl border-t border-border pt-8 text-[15px] leading-relaxed text-pretty text-soft">
          Stroke is free now, so there's nothing you need to buy. If you meant to sponsor Stroke,
          you can do that from the sponsors page, or reach us through the{" "}
          <Link to="/app/support" className={TEXT_LINK}>
            support page
          </Link>
          .
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Link to="/app/billing" className={appButton({ variant: "ghost", size: "md" })}>
            Back to billing
          </Link>
        </div>
      </div>
    );
  }

  // ── Post-payment activation flow ──────────────────────────────────────────
  if (success) {
    return (
      <div>
        {license ? (
          <StatusMark tone="success">
            <CheckIcon className="size-4" strokeWidth={2.25} />
          </StatusMark>
        ) : pollExpired ? (
          <StatusMark tone="neutral">
            <ClockIcon className="size-4" />
          </StatusMark>
        ) : (
          <StatusMark tone="neutral">
            <Loader2Icon className="size-4 motion-safe:animate-spin" />
          </StatusMark>
        )}

        {license ? (
          <PageTitle title="Payment confirmed" className="mt-6">
            Your license is ready. Activate it in Stroke → Settings → License.
          </PageTitle>
        ) : pollExpired ? (
          <PageTitle title="Still processing" className="mt-6">
            This can take a moment.{" "}
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={recovering}
              className={cn(TEXT_LINK, "disabled:opacity-40")}
            >
              {recovering ? "Checking…" : "Refresh now"}
            </button>
          </PageTitle>
        ) : (
          <PageTitle title="Generating your license…" className="mt-6">
            Usually takes a few seconds.
          </PageTitle>
        )}

        <div className="mt-10">
          {license ? (
            <LicensePanel license={license} since={license.createdAt} sinceLabel="purchased" />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-14 text-center">
              <KeyRoundIcon className="size-5 text-faint" />
              <p className="text-[15px] text-muted-foreground">
                Your key will appear here once confirmed
              </p>
            </div>
          )}
        </div>

        {license && (
          <section aria-labelledby="activate-title" className="mt-14">
            <h2 id="activate-title" className="text-[16px] font-semibold tracking-[-0.01em]">
              Start using Pro
            </h2>
            <ol className="mt-4 divide-y divide-border border-y border-border">
              {[
                {
                  step: "Download Stroke if you haven't already",
                  action: <SmartDownloadButton size="sm" alternates={false} />,
                },
                { step: "Open Stroke and sign in with this account", action: null },
                { step: "Pro unlocks by itself, no key to enter", action: null },
              ].map(({ step, action }, i) => (
                <li
                  key={step}
                  className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3"
                >
                  <div className="flex items-center gap-4">
                    <span className="w-3 text-[13px] text-faint tabular-nums">{i + 1}</span>
                    <span className="text-[15px] text-soft">{step}</span>
                  </div>
                  {action}
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="mt-10">
          <Link to="/app" className={appButton({ variant: license ? "primary" : "secondary" })}>
            Go to dashboard
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  // ── Default billing page (no ?success=true) ───────────────────────────────
  return (
    <div>
      <PageTitle title="Plan & billing">
        Stroke is free and open source. There's nothing to buy.
      </PageTitle>

      <div className="mt-8 space-y-4">
        <Notice title={license ? "Thank you for buying Stroke" : "Every feature is free"}>
          {license ? (
            <>
              Your purchase kept Stroke going until it could be free for everyone. Your license
              stays on your account below, and you're invited to be listed as a Founding Sponsor:
              look for our email, or reply to it any time. Want a refund instead? Email{" "}
              <a href="mailto:support@stroke.click?subject=Refund" className={TEXT_LINK}>
                support@stroke.click
              </a>
              .
            </>
          ) : (
            <>
              No trial, no license and no paid tier. Your account adds sync, scheduled cloud backups
              and shared links, free. If Stroke helps you, you can{" "}
              <Link to="/sponsors" className={TEXT_LINK}>
                sponsor it
              </Link>
              .
            </>
          )}
        </Notice>

        {license && (
          <LicensePanel
            license={license}
            since={license.createdAt}
            sinceLabel={enterprise?.role === "member" ? "issued" : "purchased"}
          />
        )}
      </div>
    </div>
  );
}

function PageTitle({
  title,
  className,
  children,
}: {
  title: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className={className}>
      <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-balance">
        {title}
      </h1>
      {children && (
        <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-pretty text-muted-foreground">
          {children}
        </p>
      )}
    </header>
  );
}

const MARK_TONES = {
  success: ACTIVE_PILL,
  danger: "border-destructive/25 bg-destructive/10 text-destructive",
  neutral: "border-border bg-muted text-muted-foreground",
};

/** A small round status glyph above a state's title. */
function StatusMark({
  tone,
  children,
}: {
  tone: keyof typeof MARK_TONES;
  children: React.ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 items-center justify-center rounded-full border",
        MARK_TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

/** A quiet note about the team that covers this account. */
function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-l-2 border-border py-1 pl-4">
      <span className="flex size-5 shrink-0 items-center justify-center pt-0.5 text-muted-foreground">
        <Building2Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[15px] font-medium">{title}</p>
        <p className="mt-1 text-[15px] leading-relaxed text-pretty text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground">
          {children}
        </p>
      </div>
    </div>
  );
}
