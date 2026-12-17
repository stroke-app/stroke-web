import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { CSSProperties } from "react";

import { body, btnDark, display, faint, ink, line, sans, SITE } from "./kit";

/**
 * Stroke is free and open source: the note to everyone who bought a license.
 * It thanks them, says their subscription is cancelled, and invites them to
 * be listed as a Founding Sponsor (opt-in, on /sponsors/founding/$token). A
 * refund is there if they ask. `reminder` is the shorter follow-up for people
 * who haven't answered after two weeks. Sent by POST /api/admin/founding.
 */

export interface OpenSourceEmailProps {
  name?: string | null;
  /** The opt-in link, with the buyer's token. */
  optInUrl: string;
  /** "January 16, 2027": the last day to ask for a refund. */
  refundBy: string;
  reminder?: boolean;
}

const p: CSSProperties = {
  fontFamily: sans,
  fontSize: "16px",
  lineHeight: "26px",
  color: body,
  margin: "0 0 18px",
};
const strong: CSSProperties = { color: ink, fontWeight: 600 };
const small: CSSProperties = { ...p, fontSize: "14px", lineHeight: "22px", color: faint };

export function OpenSourceEmail({ name, optInUrl, refundBy, reminder }: OpenSourceEmailProps) {
  const first = name?.trim().split(/\s+/)[0];
  const hi = first ? `Hi ${first},` : "Hi,";
  return (
    <Html>
      <Head />
      <Preview>
        {reminder
          ? "Would you like to be listed as a Founding Sponsor of Stroke? One click, and you can change it later."
          : "Stroke is now free and open source. Thank you for buying it: would you like to be listed as a Founding Sponsor?"}
      </Preview>
      <Body style={{ backgroundColor: "#ffffff", margin: 0, padding: 0, fontFamily: sans }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", padding: "40px 24px 48px" }}>
          <Img
            src={`${SITE}/icon.png`}
            width="32"
            height="32"
            alt="Stroke"
            style={{ display: "block", borderRadius: "8px", marginBottom: "28px" }}
          />

          <Text
            style={{
              fontFamily: display,
              fontSize: "28px",
              lineHeight: "34px",
              fontWeight: 600,
              letterSpacing: "-0.5px",
              color: ink,
              margin: "0 0 18px",
            }}
          >
            {reminder ? "Still want your name on Stroke?" : "Stroke is free now, thanks to you"}
          </Text>

          <Text style={p}>{hi}</Text>

          {reminder ? (
            <>
              <Text style={p}>
                A couple of weeks ago I wrote that Stroke is now free and open source, and asked if
                you'd like to be listed as a <span style={strong}>Founding Sponsor</span>, as one of
                the people who paid for it before it was free. I haven't heard back, so here's the
                link once more.
              </Text>
              <Text style={p}>
                It takes one click, and you choose the name and link that are shown. If you'd rather
                not, ignore this email: you won't hear about it again.
              </Text>
            </>
          ) : (
            <>
              <Text style={p}>
                You bought Stroke when it was a paid app. As of today it's{" "}
                <span style={strong}>free and open source</span> under the Apache-2.0 license: every
                feature, for everyone, with no trial, no license key and no telemetry. Your purchase
                is a big part of why that's possible, so thank you.
              </Text>
              <Text style={p}>What this means for you:</Text>
              <Text style={{ ...p, margin: "0 0 8px" }}>
                <span style={strong}>Nothing breaks.</span> Your license stays on your account, and
                older versions of Stroke keep treating it as valid.
              </Text>
              <Text style={{ ...p, margin: "0 0 8px" }}>
                <span style={strong}>Nothing more to pay.</span> If you had a subscription, it's
                cancelled and won't renew.
              </Text>
              <Text style={p}>
                <span style={strong}>Your account stays useful.</span> Sync, scheduled cloud backups
                and shared links are free for every account.
              </Text>
              <Text style={p}>
                I'd like to thank you in public: with your OK, your name goes on the{" "}
                <span style={strong}>Founding Sponsors</span> list on stroke.click and in the app's
                About window. You pick the name and an optional link, and you can change it or take
                it down any time.
              </Text>
            </>
          )}

          <Section style={{ margin: "8px 0 28px" }}>
            <Link href={optInUrl} style={btnDark}>
              List me as a Founding Sponsor
            </Link>
          </Section>

          <Text style={small}>
            Would you rather have your money back? Reply to this email or write to{" "}
            <Link href="mailto:support@stroke.click?subject=Refund" style={{ color: body }}>
              support@stroke.click
            </Link>{" "}
            by {refundBy} and I'll refund it in full.
          </Text>

          <Text style={{ ...p, margin: "28px 0 0" }}>
            Thank you,
            <br />
            The Stroke developer
          </Text>

          <Section
            style={{ borderTop: `1px solid ${line}`, marginTop: "36px", paddingTop: "16px" }}
          >
            <Text style={{ ...small, fontSize: "12px", lineHeight: "18px", margin: 0 }}>
              You're getting this because you bought a Stroke license with this email.{" "}
              <Link href={`${SITE}/terms`} style={{ color: faint }}>
                Terms
              </Link>{" "}
              ·{" "}
              <Link href={`${SITE}/privacy`} style={{ color: faint }}>
                Privacy
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default OpenSourceEmail;
