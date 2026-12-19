import { SiGithub, SiGoogle } from "@icons-pack/react-simple-icons";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckIcon, Loader2Icon, SmartphoneIcon } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { SITE, siteButton } from "#/components/page";
import { SignInSocialButton } from "#/components/sign-in-social-button";
import { StrokeIcon } from "#/components/stroke-icon";
import { authQueryOptions } from "#/lib/auth/queries";
import { $decidePhoneCode, $lookupPhoneCode } from "#/lib/mobile/functions";
import { PHONE_APP_URL } from "#/lib/mobile/links";
import { noIndex } from "#/lib/seo";
import { cn } from "#/lib/utils";

/**
 * GET /link: sign in the Stroke phone app. The phone shows a code like
 * KQ7M-3XPA and opens this page with ?code=; the same page works typed on a
 * computer that is already signed in. A "Connect your phone" QR opened in a
 * browser lands here too (#c=...), and only says to scan it with the app.
 */
export const Route = createFileRoute("/link")({
  validateSearch: (search: Record<string, unknown>) => ({
    code: typeof search.code === "string" ? search.code.slice(0, 16) : undefined,
  }),
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData({
      ...authQueryOptions(),
      revalidateIfStale: true,
    });
    return { user };
  },
  head: () => ({ meta: [{ title: "Sign in on your phone · Stroke" }, ...noIndex().meta] }),
  component: LinkPage,
});

const noSubscribe = () => () => {};
const readHash = () => window.location.hash;

function LinkPage() {
  const { user } = Route.useRouteContext();
  const { code } = Route.useSearch();
  const hash = useSyncExternalStore(noSubscribe, readHash, () => "");
  const fromQr = new URLSearchParams(hash.slice(1)).has("c");

  return (
    <div className={cn(SITE, "flex min-h-svh flex-col")}>
      <main className="flex flex-1 items-center justify-center px-6 pt-16 pb-24">
        <div className="flex w-full max-w-[360px] flex-col items-center text-center">
          <StrokeIcon className="size-10" alt="" />
          {fromQr ? (
            <ScanInstead />
          ) : user ? (
            <Approve initial={code ?? ""} />
          ) : (
            <SignedOut code={code} />
          )}
        </div>
      </main>
    </div>
  );
}

function ScanInstead() {
  return (
    <>
      <h1 className="mt-7 text-[2.25rem]">Scan it with Stroke</h1>
      <p className="mt-2.5 text-[15px] leading-normal text-pretty text-muted-foreground">
        This code signs in the Stroke phone app. Open the app, choose{" "}
        <span className="text-foreground">Scan a QR code</span>, and point it at the code on your
        computer.
      </p>
      <a
        href={PHONE_APP_URL}
        className={cn(siteButton({ variant: "secondary", size: "lg" }), "mt-8 w-full text-sm")}
      >
        Get the Android app
      </a>
    </>
  );
}

function SignedOut({ code }: { code?: string }) {
  const back = code ? `/link?code=${encodeURIComponent(code)}` : "/link";
  return (
    <>
      <h1 className="mt-7 text-[2.25rem]">Sign in on your phone</h1>
      <p className="mt-2.5 text-[15px] leading-normal text-pretty text-muted-foreground">
        Sign in to your Stroke account to let the phone app in.
      </p>
      <div className="mt-8 flex w-full flex-col gap-2.5">
        <SignInSocialButton
          provider="github"
          callbackURL={back}
          errorCallbackURL={back}
          icon={<SiGithub className="size-4" />}
        />
        <SignInSocialButton
          provider="google"
          callbackURL={back}
          errorCallbackURL={back}
          icon={<SiGoogle className="size-4" />}
        />
      </div>
    </>
  );
}

const CODE_RE = /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/;

function Approve({ initial }: { initial: string }) {
  const [typed, setTyped] = useState(initial.toUpperCase());
  const [code, setCode] = useState(
    CODE_RE.test(initial.toUpperCase()) ? initial.toUpperCase() : "",
  );
  const [done, setDone] = useState<"approved" | "denied" | null>(null);

  const phone = useQuery({
    queryKey: ["mobile", "code", code],
    queryFn: () => $lookupPhoneCode({ data: { code } }),
    enabled: !!code,
    retry: false,
  });

  const decide = useMutation({
    mutationFn: (approve: boolean) => $decidePhoneCode({ data: { code, approve } }),
    onSuccess: (_r, approve) => setDone(approve ? "approved" : "denied"),
    onError: (err) => toast.error(err.message || "Couldn't finish. Try again."),
  });

  if (done === "approved" || phone.data?.approved) {
    return (
      <>
        <span className="mt-7 flex size-12 items-center justify-center rounded-full bg-ink/[0.05]">
          <CheckIcon className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-[2.25rem]">Your phone is in</h1>
        <p className="mt-2.5 text-[15px] leading-normal text-pretty text-muted-foreground">
          Go back to the Stroke app. It finishes signing in by itself.
        </p>
      </>
    );
  }
  if (done === "denied") {
    return (
      <>
        <h1 className="mt-7 text-[2.25rem]">Turned down</h1>
        <p className="mt-2.5 text-[15px] leading-normal text-pretty text-muted-foreground">
          That phone wasn't signed in. You can close this page.
        </p>
      </>
    );
  }

  if (!code || phone.data === null || phone.isError) {
    return (
      <>
        <h1 className="mt-7 text-[2.25rem]">Enter the code</h1>
        <p className="mt-2.5 text-[15px] leading-normal text-pretty text-muted-foreground">
          {phone.data === null || phone.isError
            ? "That code isn't waiting any more. Check the code on your phone, or start again there."
            : "Type the code the Stroke app shows on your phone."}
        </p>
        <form
          className="mt-7 flex w-full flex-col gap-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            const next = typed.trim().toUpperCase();
            if (CODE_RE.test(next)) setCode(next);
            else toast.error("Codes look like KQ7M-3XPA.");
          }}
        >
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value.toUpperCase())}
            placeholder="KQ7M-3XPA"
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            aria-label="Code from the phone"
            className="h-11 w-full rounded-lg bg-ink/[0.03] px-3.5 text-center font-mono text-[17px] tracking-[0.2em] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--ink)_10%,transparent)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--ink)]"
          />
          <button
            type="submit"
            className={cn(siteButton({ variant: "primary", size: "lg" }), "w-full text-sm")}
          >
            Continue
          </button>
        </form>
      </>
    );
  }

  if (phone.isPending) {
    return <Loader2Icon className="mt-10 size-5 animate-spin text-muted-foreground" />;
  }

  const busy = decide.isPending;
  const name = phone.data.deviceName ?? (phone.data.os === "ios" ? "an iPhone" : "a phone");
  return (
    <>
      <h1 className="mt-7 text-[2rem] leading-tight text-balance">Sign in on {name}?</h1>
      <p className="mt-2.5 text-[15px] leading-normal text-pretty text-muted-foreground">
        The Stroke app on this phone gets your account: your hosts, and your synced connections once
        you unlock them. Only continue if your phone shows{" "}
        <span className="font-mono text-foreground">{code}</span>.
      </p>
      <span className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full bg-ink/[0.05] px-3 py-1.5 text-[13px] text-soft">
        <SmartphoneIcon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="truncate">{name}</span>
      </span>
      <div className="mt-7 flex w-full flex-col gap-2.5">
        <button
          type="button"
          disabled={busy}
          aria-busy={busy}
          onClick={() => decide.mutate(true)}
          className={cn(siteButton({ variant: "primary", size: "lg" }), "w-full text-sm")}
        >
          {busy && decide.variables && <Loader2Icon className="size-4 animate-spin" />}
          Sign in
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => decide.mutate(false)}
          className={cn(siteButton({ variant: "secondary", size: "lg" }), "w-full text-sm")}
        >
          That's not my phone
        </button>
      </div>
    </>
  );
}
