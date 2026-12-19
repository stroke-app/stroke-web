import { useMutation } from "@tanstack/react-query";
import { Loader2Icon, QrCodeIcon } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { appButton, Card, CardHeader } from "#/components/app-ui";
import { $mintPhoneLink } from "#/lib/mobile/functions";
import { PHONE_APP_URL } from "#/lib/mobile/links";

type Shown = { svg: string; expiresAt: number };

/**
 * "Connect your phone": a one-time QR the Stroke phone app scans to sign in
 * with this account. It works once, for five minutes. The website doesn't hold
 * the sync key, so the phone asks for the sync passphrase afterwards; the
 * desktop app's own QR hands the key over and skips that.
 */
export function ConnectPhone() {
  const [shown, setShown] = useState<Shown | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!shown) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [shown]);

  const mint = useMutation({
    mutationFn: async () => {
      const { code, expiresAt } = await $mintPhoneLink();
      const url = `${window.location.origin}/link#${new URLSearchParams({ c: code })}`;
      const svg = await QRCode.toString(url, {
        type: "svg",
        errorCorrectionLevel: "M",
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      });
      return { svg, expiresAt };
    },
    onSuccess: (next) => {
      setNow(Date.now());
      setShown(next);
    },
    onError: (err) => toast.error(err.message || "Couldn't make a code. Try again."),
  });

  const left = shown ? Math.max(0, shown.expiresAt - now) : 0;
  const expired = !!shown && left === 0;
  const minutes = Math.floor(left / 60_000);
  const seconds = String(Math.floor((left % 60_000) / 1000)).padStart(2, "0");

  return (
    <Card aria-labelledby="phone-title">
      <CardHeader
        id="phone-title"
        title="Your phone"
        description="Browse your databases from the Stroke phone app, from anywhere. Scan this code with the app to sign it in."
      />
      <div className="mt-4 flex flex-wrap items-start gap-6">
        {shown && !expired ? (
          <img
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(shown.svg)}`}
            alt="QR code that signs in the Stroke phone app"
            className="size-[184px] shrink-0 rounded-lg bg-white p-2"
          />
        ) : (
          <button
            type="button"
            onClick={() => mint.mutate()}
            disabled={mint.isPending}
            className={appButton({ variant: "secondary" })}
          >
            {mint.isPending ? (
              <Loader2Icon className="size-4 motion-safe:animate-spin" />
            ) : (
              <QrCodeIcon className="size-4" strokeWidth={1.75} />
            )}
            {expired ? "Show a new code" : "Show a QR code"}
          </button>
        )}
        <div className="min-w-0 flex-1 basis-[240px] text-[13px] leading-relaxed text-muted-foreground">
          {shown && !expired ? (
            <p aria-live="polite">
              Works once, for {minutes}:{seconds} more. In the app, choose{" "}
              <span className="text-foreground">Scan a QR code</span>. It asks for your sync
              passphrase once, to unlock your hosts.
            </p>
          ) : (
            <p>
              Or open the app, choose <span className="text-foreground">Sign in</span>, and approve
              the code it shows at stroke.click/link.
            </p>
          )}
          <p className="mt-2">
            No app yet?{" "}
            <a href={PHONE_APP_URL} className="font-medium text-foreground hover:text-soft">
              Get it for Android
            </a>
            .
          </p>
        </div>
      </div>
    </Card>
  );
}
