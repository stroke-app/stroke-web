import { Link } from "@tanstack/react-router";
import type * as React from "react";

import { addressOf, MAIN_HOST } from "#/lib/hosts";

type Props = Omit<React.ComponentProps<"a">, "href"> & {
  to: React.ComponentProps<typeof Link>["to"];
  params?: Record<string, string>;
};

/**
 * A link to a page of the site. A click on one with an address of its own opens
 * it there (sdk.stroke.click). The href stays the page's canonical address, so
 * search engines count every link for the one page they keep.
 */
export function PageLink({ to, params, onClick, ...props }: Props) {
  const address = to && addressOf(to);
  if (!address) return <Link to={to} params={params as never} onClick={onClick} {...props} />;
  return (
    <a
      href={`https://${MAIN_HOST}${to}`}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        // A new tab, a new window or a download keeps the browser's own way.
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
          return;
        e.preventDefault();
        window.location.assign(address);
      }}
    />
  );
}
