import "@tanstack/react-start/server-only";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { checkout, dodopayments, portal, webhooks } from "@dodopayments/better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { betterAuth } from "better-auth/minimal";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import DodoPayments from "dodopayments";

import { env } from "#/env/server";
import { COOKIE_PREFIX } from "#/lib/auth/shared-session";
import { handleBillingEvent } from "#/lib/billing/service";
import { db } from "#/lib/db";
import * as schema from "#/lib/db/schema";
import { requestGeo } from "#/lib/geo";
import { MAIN_HOST } from "#/lib/hosts";
import { createPlunkContact } from "#/lib/mail/client";
import { recordSignIn } from "#/lib/signins";

export const dodoClient = new DodoPayments({
  bearerToken: env.DODO_PAYMENTS_API_KEY,
  environment: env.DODO_ENVIRONMENT,
});

export const STROKE_LICENSE_SLUG = "stroke-license";

const CHECKOUT_PATHS = ["/dodopayments/checkout", "/dodopayments/checkout-session"];

function metadataUserId(metadata: Record<string, unknown> | undefined): string | undefined {
  const value = metadata?.userId;
  return typeof value === "string" ? value : undefined;
}

function metadataPlan(metadata: Record<string, unknown> | undefined): string | undefined {
  const value = metadata?.plan;
  return typeof value === "string" ? value : undefined;
}

// Stroke is free: the checkout plugin offers no products. The only thing on
// sale is "Sponsor Stroke", bought through its own hosted Dodo link
// (sponsorCheckoutUrl), not through this plugin.
const checkoutProducts: { productId: string; slug: string }[] = [];

export const auth = betterAuth({
  baseURL: env.VITE_BASE_URL,
  // One sign-in for stroke.click and every address under it.
  advanced: {
    cookiePrefix: COOKIE_PREFIX,
    crossSubDomainCookies: {
      enabled: new URL(env.VITE_BASE_URL).hostname === MAIN_HOST,
      domain: MAIN_HOST,
    },
  },
  telemetry: {
    enabled: false,
  },
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
  }),

  hooks: {
    // Nothing is sold through the plugin's checkout endpoints any more: old
    // pages or scripts that still call them get a clear answer, not a charge.
    before: createAuthMiddleware(async (ctx) => {
      if (!CHECKOUT_PATHS.includes(ctx.path)) return;
      throw new APIError("GONE", {
        message: "Stroke is free and open source, so there's nothing to buy. Thank you!",
      });
    }),
  },

  // Add every new user to Plunk as a contact. Best-effort: createPlunkContact
  // never throws, so a mail-provider hiccup can't block sign-up.
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await createPlunkContact({ email: user.email, name: user.name });
        },
      },
    },
    // Where each web sign-in came from: the session keeps its country, and
    // sign_ins gets the full row (see lib/geo.ts).
    session: {
      create: {
        // Neither may fail a sign-in: at worst the country is missing.
        before: async (session, ctx) => {
          try {
            return { data: { ...session, country: requestGeo(ctx?.request).country } };
          } catch {
            return { data: session };
          }
        },
        after: async (session, ctx) => {
          try {
            await recordSignIn({
              userId: session.userId,
              source: "web",
              geo: requestGeo(ctx?.request),
            });
          } catch (e) {
            console.error("sign-in record failed", e);
          }
        },
      },
    },
  },

  // https://www.better-auth.com/docs/integrations/tanstack#usage-tips
  plugins: [
    tanstackStartCookies(),
    dodopayments({
      client: dodoClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: checkoutProducts,
          successUrl: "/app/billing?success=true",
          authenticatedUsersOnly: true,
        }),
        portal(),
        webhooks({
          webhookKey: env.DODO_WEBHOOK_KEY,
          onPaymentSucceeded: async (payload) => {
            await handleBillingEvent({
              type: "payment.succeeded",
              raw: payload,
              data: {
                paymentId: payload.data.payment_id,
                customerId: payload.data.customer.customer_id,
                amount: payload.data.total_amount,
                currency: payload.data.currency,
                userId: metadataUserId(payload.data.metadata),
                plan: metadataPlan(payload.data.metadata),
                email: payload.data.customer.email,
                customerName: payload.data.customer.name ?? undefined,
                productIds: (payload.data.product_cart ?? []).map((p) => p.product_id),
              },
            });
          },
          onPaymentFailed: async (payload) => {
            await handleBillingEvent({
              type: "payment.failed",
              raw: payload,
              data: {
                paymentId: payload.data.payment_id,
                customerId: payload.data.customer.customer_id,
                userId: metadataUserId(payload.data.metadata),
              },
            });
          },
          onRefundSucceeded: async (payload) => {
            await handleBillingEvent({
              type: "refund.succeeded",
              raw: payload,
              data: {
                paymentId: payload.data.payment_id ?? undefined,
                amount: payload.data.amount ?? undefined,
                userId: metadataUserId(payload.data.metadata ?? undefined),
              },
            });
          },
        }),
      ],
    }),
  ],

  // https://www.better-auth.com/docs/concepts/session-management#session-caching
  session: {
    // Set by the session hook above, never by the client.
    additionalFields: {
      country: { type: "string", required: false, input: false },
    },
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },

  // https://www.better-auth.com/docs/concepts/users-accounts#account-linking
  // A sign-in whose email matches an existing user joins that user, so one
  // person keeps one account (and license) across GitHub and Google.
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies every address it issues, so its sign-ins always link.
      // GitHub isn't trusted: it can report an address the user never
      // verified, which would hand them someone else's account. It still links
      // whenever GitHub says the email is verified.
      trustedProviders: ["google"],
    },
  },

  // https://www.better-auth.com/docs/concepts/oauth
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID!,
      clientSecret: env.GITHUB_CLIENT_SECRET!,
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID!,
      clientSecret: env.GOOGLE_CLIENT_SECRET!,
    },
  },

  emailAndPassword: {
    enabled: false,
  },

  experimental: {
    // https://www.better-auth.com/docs/adapters/drizzle#joins-experimental
    joins: true,
  },
});
