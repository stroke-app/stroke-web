import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { PageHeader, PageShell, siteButton } from "#/components/page";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { $getFoundingInvite, $respondFounding } from "#/lib/sponsors/functions";
import { cn } from "#/lib/utils";

const inviteQuery = (token: string) => ({
  queryKey: ["sponsors", "founding", "invite", token],
  queryFn: () => $getFoundingInvite({ data: { token } }),
  staleTime: Infinity,
});

/**
 * The opt-in page behind the Founding Sponsors email. Nobody is listed until
 * they say yes here, and they can come back and change their answer.
 */
export const Route = createFileRoute("/sponsors_/founding/$token")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(inviteQuery(params.token)).catch(() => null),
  head: () => ({
    meta: [{ title: "Founding Sponsors · Stroke" }, { name: "robots", content: "noindex" }],
  }),
  component: FoundingPage,
});

const LINK =
  "text-foreground underline decoration-ink/25 underline-offset-4 hover:decoration-ink/60";

function FoundingPage() {
  const { token } = Route.useParams();
  const queryClient = useQueryClient();
  const { data: invite, isPending } = useQuery(inviteQuery(token));

  const [displayName, setDisplayName] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const name = displayName ?? invite?.displayName ?? invite?.name ?? "";
  const link = url ?? invite?.url ?? "";

  const respond = useMutation({
    mutationFn: (list: boolean) =>
      $respondFounding({
        data: { token, list, displayName: name || undefined, url: link || undefined },
      }),
    onSuccess: (next) => queryClient.setQueryData(inviteQuery(token).queryKey, next),
  });

  if (isPending) return <PageShell>{null}</PageShell>;

  if (!invite) {
    return (
      <PageShell>
        <PageHeader
          eyebrow="Founding Sponsors"
          title="This link doesn't work."
          description="It may have been cut off by your email app. Open it again from the email, or reply to that email and we'll sort it out."
          actions={
            <Link to="/sponsors" className={siteButton({ variant: "secondary", size: "lg" })}>
              See the sponsors
            </Link>
          }
        />
      </PageShell>
    );
  }

  const listed = invite.status === "listed";
  const declined = invite.status === "declined";
  const firstName = invite.name?.split(" ")[0];

  return (
    <PageShell>
      <PageHeader
        eyebrow="Founding Sponsors"
        title={firstName ? `Thank you, ${firstName}.` : "Thank you."}
        sub="Stroke is free now, thanks to you."
        description="You bought Stroke before it was free and open source. That paid for the work that got it here. If you'd like, we'll list you as a Founding Sponsor on stroke.click and in the app's About window."
      />

      <section className="border-t border-border">
        <div className="mx-auto max-w-xl px-6 py-14">
          {(listed || declined) && (
            <p
              role="status"
              className="mb-8 rounded-[20px] bg-card px-5 py-4 text-[15px] text-pretty text-soft"
            >
              {listed ? (
                <>
                  <span className="font-medium text-foreground">You're listed</span> as{" "}
                  {invite.displayName}.{" "}
                  <Link to="/sponsors" hash="founding" className={LINK}>
                    See it
                  </Link>
                  . You can change the name or link below, or take it down.
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground">Got it, you won't be listed.</span>{" "}
                  Changed your mind? Fill in the name below and choose List me.
                </>
              )}
            </p>
          )}

          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              respond.mutate(true);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="founding-name">Name to show</Label>
              <Input
                id="founding-name"
                value={name}
                maxLength={60}
                required
                autoComplete="name"
                onChange={(e) => setDisplayName(e.target.value)}
              />
              <p className="text-[13px] text-muted-foreground">
                Your name, a handle or your company. Shown exactly as typed.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="founding-url">Link (optional)</Label>
              <Input
                id="founding-url"
                value={link}
                maxLength={200}
                inputMode="url"
                autoComplete="url"
                placeholder="https://"
                onChange={(e) => setUrl(e.target.value)}
              />
              <p className="text-[13px] text-muted-foreground">
                Your site, GitHub or X profile. https links only.
              </p>
            </div>

            {respond.error && (
              <p role="alert" className="text-[14px] text-destructive">
                {respond.error instanceof Error ? respond.error.message : "Something went wrong."}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={respond.isPending || !name.trim()}
                className={siteButton({ size: "lg" })}
              >
                {listed ? "Save changes" : "List me"}
              </button>
              {!declined && (
                <button
                  type="button"
                  disabled={respond.isPending}
                  onClick={() => respond.mutate(false)}
                  className={cn(siteButton({ variant: "ghost", size: "lg" }))}
                >
                  {listed ? "Take me off the list" : "No thanks"}
                </button>
              )}
            </div>
          </form>

          <p className="mt-12 text-[14px] leading-relaxed text-pretty text-muted-foreground">
            Your license stays on your account, and older versions of Stroke keep treating it as
            valid. Would you rather have a refund? Email{" "}
            <a href="mailto:support@stroke.click?subject=Refund" className={LINK}>
              support@stroke.click
            </a>{" "}
            within 30 days of our email. See the{" "}
            <Link to="/terms" className={LINK}>
              terms
            </Link>
            .
          </p>
        </div>
      </section>
    </PageShell>
  );
}
