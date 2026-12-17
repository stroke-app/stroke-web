import { createFileRoute, Link } from "@tanstack/react-router";
import { CodeIcon, HeartIcon, ShieldCheckIcon, UserIcon } from "lucide-react";

import { LegalList, LegalPage, LegalSection, SUPPORT_EMAIL } from "#/components/legal";
import { REPO_URL } from "#/components/site-chrome";
import { seo } from "#/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    seo({
      title: "Terms of Service · Stroke database client",
      description:
        "The terms for the Stroke database client and stroke.click: free and open source under Apache-2.0, with optional free accounts for sync, scheduled cloud backups and shared links.",
      path: "/terms",
      breadcrumbs: [{ name: "Terms of Service", path: "/terms" }],
    }),
  component: TermsPage,
});

const HIGHLIGHTS = [
  {
    icon: HeartIcon,
    title: "Free, every feature",
    body: "No trial, no license, no paywall. The whole app is free to use, at home or at work.",
  },
  {
    icon: CodeIcon,
    title: "Open source",
    body: "Apache-2.0. Read it, change it, build it, ship it, as the license allows.",
  },
  {
    icon: UserIcon,
    title: "Account optional",
    body: "Sign in only for sync, scheduled cloud backups and shared links. Those are free too.",
  },
  {
    icon: ShieldCheckIcon,
    title: "No telemetry",
    body: "The app doesn't send usage analytics. Your databases stay on your machine.",
  },
];

function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="December 17, 2026"
      intro="These terms cover the Stroke desktop app, the stroke.click website, and the free account services. They're written to be read. The short version: Stroke is free and open source, an account is optional, and we ask that you use the hosted services in good faith."
      highlights={HIGHLIGHTS}
    >
      <LegalSection number="01" title="Who we are">
        <p>
          Stroke is a desktop database client distributed from{" "}
          <a href="https://stroke.click">stroke.click</a>. "Stroke", "we", and "us" refer to its
          developer. By creating an account or using the website and its services, you agree to
          these terms. Using the app itself needs no account; the software license in section 02
          covers it.
        </p>
      </LegalSection>

      <LegalSection
        number="02"
        title="The software and its license"
        summary="Apache-2.0: free to use, change and redistribute."
      >
        <p>
          Stroke is open source under the{" "}
          <a href={`${REPO_URL}/blob/master/LICENSE`} target="_blank" rel="noopener noreferrer">
            Apache License 2.0
          </a>
          . You may use it for any purpose, personally or commercially, and read, modify, build and
          redistribute it under that license's conditions. Where these terms and the license file
          differ, the license file governs the software.
        </p>
        <p>
          The license covers the code, not the name. The Stroke name and logo are trademarks; see{" "}
          <a
            href={`${REPO_URL}/blob/master/TRADEMARK.md`}
            target="_blank"
            rel="noopener noreferrer"
          >
            TRADEMARK.md
          </a>{" "}
          for how to refer to Stroke and how to name a fork.
        </p>
      </LegalSection>

      <LegalSection number="03" title="Accounts" summary="Optional, free, one per person.">
        <p>
          An account is optional. It turns on the hosted services in section 04. You can sign in
          with GitHub or Google; if both use the same verified email, they share one account. You're
          responsible for activity under your account and agree to give accurate information. We may
          suspend accounts that abuse the services, for example by attacking the website or getting
          around fair-use limits.
        </p>
      </LegalSection>

      <LegalSection
        number="04"
        title="Hosted services"
        summary="Sync, cloud backups and shared links are free, within fair-use limits."
      >
        <p>With a free account, Stroke can:</p>
        <LegalList
          items={[
            "Sync your connections, workspaces and settings across your devices, end-to-end encrypted.",
            "Run scheduled backups of your databases to Stroke Cloud storage.",
            "Publish shared links and embeds of query results you choose to share.",
          ]}
        />
        <p>
          These services cost us money to run, so each has fair-use limits (for example a storage
          quota for backups and a cap on active shared links), shown in the app and on your account
          page. We may change the limits, or change or end a service, as Stroke evolves. If we end
          one, we'll give notice and time to download what you stored there. They are not a
          replacement for your own backups.
        </p>
      </LegalSection>

      <LegalSection
        number="05"
        title="Past purchases"
        summary="Licenses bought before Stroke went open source."
      >
        <p>
          Stroke was sold as a paid license before it became free. Any license you bought stays on
          your account and older app versions keep treating it as valid. Subscriptions have been
          cancelled and will not renew. If you bought a license and would like your money back,
          email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> within 30 days of the
          announcement email and we'll refund it through Dodo Payments, our payment provider and
          merchant of record. People who bought a license are invited, if they want, to be listed as
          Founding Sponsors.
        </p>
      </LegalSection>

      <LegalSection
        number="06"
        title="Sponsorship"
        summary="Optional, and it buys no extra features."
      >
        <p>
          You can support Stroke by sponsoring it. Sponsorship is voluntary and doesn't unlock
          anything: everyone gets the same app. Payments are processed by Dodo Payments; we never
          see your card details. Sponsors who agree may be listed on the website and in the app.
        </p>
      </LegalSection>

      <LegalSection
        number="07"
        title="AI features"
        summary="Free AI has daily limits, and its answers need checking."
      >
        <p>
          Stroke includes a free AI tier with daily limits per device and per network. It's offered
          as is, and its limits, models, and availability may change or end at any time. If you
          connect your own AI provider instead, that provider's terms apply to your use of it.
        </p>
        <p>
          AI output can be wrong.{" "}
          <strong>Review any SQL an assistant suggests before you run it</strong>, especially
          statements that change or delete data. You're responsible for what runs against your
          databases. Don't use the free tier to generate unlawful content or to resell access to it.
        </p>
      </LegalSection>

      <LegalSection number="08" title="Reviews">
        <p>
          When you submit a review, you let us publish it on stroke.click with the name and title
          you provide. We may choose not to publish a review, or remove one later.
        </p>
      </LegalSection>

      <LegalSection number="09" title="Acceptable use">
        <p>When using the website, the hosted services, and the free AI tier, you agree not to:</p>
        <LegalList
          items={[
            "Probe, disrupt, or overload the services, or access accounts or data that aren't yours.",
            "Get around usage limits, for example by rotating device identifiers or creating accounts in bulk.",
            "Use shared links or backups to host or distribute unlawful content or malware.",
            "Use the services in violation of the laws that apply to you.",
          ]}
        />
      </LegalSection>

      <LegalSection number="10" title="Your data and your databases">
        <p>
          Stroke connects to your databases directly from your device. Your credentials, queries,
          and results stay on your machine unless you choose to sync, back up or share them, as
          described in the <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection number="11" title="Disclaimer of warranty">
        <p>
          The software and the services are provided <strong>"as is"</strong> and{" "}
          <strong>"as available"</strong>, without warranties of any kind, express or implied,
          including merchantability, fitness for a particular purpose, and non-infringement. Stroke
          operates on your databases at your direction; you're responsible for your own backups and
          for the queries you run.
        </p>
      </LegalSection>

      <LegalSection number="12" title="Limitation of liability">
        <p>
          To the maximum extent permitted by law, we aren't liable for any indirect, incidental,
          special, or consequential damages, or for loss of data, profits, or business, arising from
          your use of the software or the services. Our total liability for any claim is limited to
          the amount you paid us in the 12 months before the claim arose, or 10 US dollars if you
          paid nothing.
        </p>
      </LegalSection>

      <LegalSection number="13" title="Changes to these terms">
        <p>
          We may update these terms as Stroke evolves. If a change is material, we'll note it on
          this page and update the date at the top. Continuing to use the services after a change
          takes effect means you accept the new terms.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
