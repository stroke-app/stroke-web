import { Link } from "@tanstack/react-router";
import type * as React from "react";

import { addressOf } from "#/lib/hosts";

type Props = Omit<React.ComponentProps<"a">, "href"> & {
  to: React.ComponentProps<typeof Link>["to"];
  params?: Record<string, string>;
};

/**
 * A link to a page of the site. The ones with an address of their own open
 * there (sdk.stroke.click); the rest stay in the app.
 */
export function PageLink({ to, params, ...props }: Props) {
  const address = to && addressOf(to);
  if (address) return <a href={address} {...props} />;
  return <Link to={to} params={params as never} {...props} />;
}
