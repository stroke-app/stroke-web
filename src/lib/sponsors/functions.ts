import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as z from "zod";

import { foundingInvite, listedFoundingSponsors, respondFounding } from "#/lib/sponsors/founding";
import { sponsorCheckoutUrl, sponsorTotals } from "#/lib/sponsors/service";

/** The goal bar and the checkout link, for /sponsors and the home page. */
export const $getSponsorStatus = createServerFn({ method: "GET" }).handler(async () => ({
  ...(await sponsorTotals()),
  checkoutUrl: sponsorCheckoutUrl(),
}));

export const sponsorStatusQueryOptions = () =>
  queryOptions({
    queryKey: ["sponsors", "status"],
    queryFn: ({ signal }) => $getSponsorStatus({ signal }),
    staleTime: 5 * 60 * 1000,
  });

const tokenInput = z.object({ token: z.string().max(128) });

/** The founding-sponsor invite behind an email link, or null if the link is wrong. */
export const $getFoundingInvite = createServerFn({ method: "GET" })
  .inputValidator(tokenInput)
  .handler(async ({ data }) => foundingInvite(data.token));

/** Opt in (with the name and link to show) or out. */
export const $respondFounding = createServerFn({ method: "POST" })
  .inputValidator(
    tokenInput.extend({
      list: z.boolean(),
      displayName: z.string().trim().max(60).optional(),
      url: z.string().trim().max(200).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const ok = await respondFounding(data.token, data);
    if (!ok) throw new Error("This link isn't valid any more. Reply to the email and we'll help.");
    return foundingInvite(data.token);
  });

/** Founding Sponsors who chose to be listed, for /sponsors. */
export const $getFoundingSponsors = createServerFn({ method: "GET" }).handler(() =>
  listedFoundingSponsors(),
);

export const foundingSponsorsQueryOptions = () =>
  queryOptions({
    queryKey: ["sponsors", "founding"],
    queryFn: ({ signal }) => $getFoundingSponsors({ signal }),
    staleTime: 5 * 60 * 1000,
  });
