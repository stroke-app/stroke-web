import { createFileRoute, Link } from "@tanstack/react-router";
import { BanIcon, HardDriveIcon, KeyRoundIcon, ShieldCheckIcon } from "lucide-react";

import { LegalList, LegalPage, LegalSection, SUPPORT_EMAIL } from "#/components/legal";
import { seo } from "#/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    seo({
      title: "Privacy Policy · Stroke database client",
      description:
        "What the Stroke database client and stroke.click collect, what they never collect, and your choices. Your database credentials, queries, and data never leave your device.",
      path: "/privacy",
      breadcrumbs: [{ name: "Privacy Policy", path: "/privacy" }],
    }),
  component: PrivacyPage,
});

const HIGHLIGHTS = [
  {
    icon: HardDriveIcon,
    title: "Your databases stay with you",
    body: "Queries and results never leave your device. Synced credentials are end-to-end encrypted.",
  },
  {
    icon: KeyRoundIcon,
    title: "Accounts are optional",
    body: "Only for sync, cloud backups and shared links. Synced data is encrypted so we can't read it.",
  },
  {
    icon: ShieldCheckIcon,
    title: "No telemetry",
    body: "The app sends no usage analytics, launch counts or feature tracking.",
  },
  {
    icon: BanIcon,
    title: "No ads, no selling",
    body: "We don't sell data or share it for advertising. Ever.",
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 17, 2026"
      intro="Stroke is free and open source, and built on a simple boundary: the desktop app works with your databases on your machine, and our servers only handle the optional account services you turn on. The app sends no telemetry. This policy describes what crosses that boundary, what never does, and the choices you have."
      highlights={HIGHLIGHTS}
    >
      <LegalSection
        number="01"
        title="What stays on your device"
        summary="Everything about your databases lives only on your computer."
      >
        <p>
          Connection details (hosts, ports, usernames, passwords, file paths, and tokens), saved
          queries, dashboards, AI provider keys you add, and your preferences are stored locally on
          your device. Stroke connects to your databases directly from your machine. Nothing is
          proxied through our servers, and{" "}
          <strong>we never receive your schemas, queries, or query results</strong>, or your
          credentials in a form we can read.
        </p>
        <p>
          <strong>If you turn on sync</strong> (signed in, with a sync passphrase you choose), your
          connections (credentials included), workspaces, and settings are encrypted on your device
          with XChaCha20-Poly1305 before they are uploaded. The key is protected by your passphrase
          (Argon2id) and never leaves your devices in a readable form, so our servers store only
          ciphertext they cannot decrypt. If you lose the passphrase we cannot recover the data; you
          can reset sync, which deletes the encrypted copies, or delete your account, which deletes
          them with it.
        </p>
        <p>
          <strong>If you set up scheduled cloud backups</strong>, the app uploads the backup files
          it makes to our storage (Cloudflare R2) under your account, encrypted on your device first
          when backup encryption is on. We keep them until you delete the job or your account.
          <strong> If you publish a shared link</strong>, the results you chose to share are stored
          encrypted, and the key stays in the part of the link after the #, which never reaches our
          servers. Anyone with the full link can read it until you revoke it.
        </p>
        <p>
          If you connect the built-in AI chat to your own AI provider, or connect an MCP client such
          as Claude or Cursor to Stroke, data flows directly between your machine and that provider,
          under its terms, not ours.
        </p>
      </LegalSection>

      <LegalSection
        number="02"
        title="What the desktop app sends us"
        summary="No telemetry. Only what the features you use need."
      >
        <p>
          The app sends <strong>no usage analytics</strong>: no launch counts, no feature tracking,
          no crash reports unless you send one yourself. It contacts our servers only for the
          features below. Update checks and downloads go to GitHub Releases, not to us.
        </p>
        <LegalList
          items={[
            <>
              <strong>Your account, if you sign in.</strong> A sign-in token, a random device
              identifier, the device's name, the app version and your operating system, so you can
              see and remove your devices, and the sync, backup and sharing requests you make.
            </>,
            <>
              <strong>The free AI tier, if you use it.</strong> Your messages are sent through our
              servers to the AI model that answers them (see section 07). We don't store your
              messages or the replies. We count requests per device and per IP address each day to
              keep the free tier fair. Operational logs can briefly hold a short fragment of a reply
              while we diagnose a failure. Anything you put in a message, including schema or data
              you choose to share, goes to the model to get an answer.
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection
        number="03"
        title="Your account"
        summary="Optional. Holds what sign-in and the account services need."
      >
        <p>When you sign in with GitHub or Google, we receive and store:</p>
        <LegalList
          items={[
            "Your name, email address, and avatar from the provider you chose. We never see your password.",
            "If you later sign in with the other provider using the same verified email, both sign-ins are linked to one account.",
            "Session data: a cookie that keeps you signed in, plus your IP address and browser user agent, kept for session security.",
            <>
              <strong>Where you sign in from</strong>: each time you sign in, on the website or in
              the app, we record your IP address and the approximate location it maps to (country,
              region, city, time zone and network), which our host, Cloudflare, provides with the
              request. No other service is asked. From the app we also record its version, your
              operating system and a random device identifier. We use this only to understand where
              Stroke is used and how it grows, and to spot sign-ins that look wrong on your account.
              It is never sold, never shared for advertising, and never used to locate you more
              precisely. It is deleted with your account.
            </>,
            <>
              <strong>Payment records</strong>: licenses bought before Stroke became free, and
              sponsorships, with the status and amount of each payment, kept for accounting.
              Checkout happens on Dodo Payments; card details never reach our servers.
            </>,
            <>
              <strong>Founding Sponsors</strong>: if you bought a license and agree to be listed,
              the display name and link you give us, published on the website and in the app. You
              can ask to be removed at any time.
            </>,
          ]}
        />
        <p>
          Reviews you submit are published on the site with the name and title you give, once
          approved.
        </p>
      </LegalSection>

      <LegalSection
        number="04"
        title="Email"
        summary="We email you about your account, and occasionally about Stroke."
      >
        <p>
          When you create an account, your name and email are added to Plunk, the service we use to
          send email. We use it for notices about your account and any payments, and for occasional
          product updates. You can stop product updates at any time by unsubscribing from one, or by
          emailing <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection number="05" title="What we never do">
        <LegalList
          items={[
            "Collect your database credentials, schemas, queries, or query results.",
            "Collect usage analytics from the app.",
            "Sell personal data, or share it with anyone for advertising.",
            "Run ads, or load advertising trackers on the site or in the app.",
          ]}
        />
      </LegalSection>

      <LegalSection
        number="06"
        title="Cookies and local storage"
        summary="A sign-in cookie always; analytics only if you accept them."
      >
        <p>
          A session cookie keeps you signed in. It's essential to the site and doesn't need consent.
          Your theme choice in the dashboard and your cookie choice are remembered in your browser's
          local storage, not in cookies.
        </p>
        <p>
          We use privacy-friendly product analytics (PostHog) on the website to learn which pages
          are useful, <strong>only after you accept</strong> through the cookie banner. If you
          decline, no analytics cookies are set and nothing is tracked, and the site works the same
          either way. You can change your choice by clearing this site's storage. We never use
          advertising cookies.
        </p>
      </LegalSection>

      <LegalSection number="07" title="Services we rely on">
        <p>A small number of providers process data on our behalf, each for one job:</p>
        <LegalList
          items={[
            <>
              <strong>Cloudflare</strong> hosts the website, the database, the account API, and
              backup and shared-link storage, and runs the free AI tier's models (Workers AI).
              Requests to stroke.click pass through Cloudflare's network.
            </>,
            <>
              <strong>Groq, Cerebras, and OpenRouter</strong> answer free AI tier requests when
              Cloudflare's daily allocation runs out.
            </>,
            <>
              <strong>Dodo Payments</strong> processes sponsorships and past license purchases as
              merchant of record, and handles billing details under its own privacy policy.
            </>,
            <>
              <strong>GitHub and Google</strong> provide sign-in. Installers are served from GitHub
              Releases, so downloading Stroke is a request to GitHub.
            </>,
            <>
              <strong>Plunk</strong> sends our email.
            </>,
            <>
              <strong>PostHog</strong> provides website analytics, loaded through a same-origin
              proxy and only after you opt in.
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection number="08" title="How long we keep data">
        <p>
          Account records are kept while your account exists, and payment records as long as
          accounting rules require. Devices are removed when you sign out of them or remove them on
          your account page. Synced data, backups and shared links are deleted when you reset sync,
          delete them, or delete your account. Free AI request counts are kept as daily totals. If
          you delete your account, we delete your personal data, keeping only what payment
          regulations oblige us to retain.
        </p>
      </LegalSection>

      <LegalSection number="09" title="Security">
        <p>
          Your database credentials never reach us, so they can't leak from us. Synced data is
          end-to-end encrypted. Everything between the app, the website, and our servers travels
          over HTTPS, payments are handled entirely by Dodo Payments, and access to our systems is
          limited to the people who run Stroke. The app's source is public, so anyone can check what
          it sends.
        </p>
      </LegalSection>

      <LegalSection
        number="10"
        title="Your rights"
        summary="See, correct, export, or delete your data by asking."
      >
        <p>
          You can view and update your account details from your dashboard, and ask for a copy of
          your data, a correction, or deletion at any time by emailing{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Laws like the GDPR and the CCPA
          give some people these rights formally; we honor them for everyone.
        </p>
      </LegalSection>

      <LegalSection number="11" title="Children">
        <p>
          Stroke is a tool for professionals and isn't directed at children under 16. We don't
          knowingly collect data from them; if you believe a child has created an account, email us
          and we'll delete it.
        </p>
      </LegalSection>

      <LegalSection number="12" title="Changes to this policy">
        <p>
          If what we collect changes, we'll update this page and the date at the top, and call out
          the change in the release notes before it ships. Because the app is open source, you can
          also see every change in its code. The terms that govern the service are in the{" "}
          <Link to="/terms">Terms of Service</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
