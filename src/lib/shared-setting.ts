import { MAIN_HOST } from "./hosts";

/**
 * A choice that holds on every address of the site. localStorage belongs to one
 * host, so stroke.click and sdk.stroke.click would each ask again. The cookie
 * covers them all; localStorage stays as the fallback for older visits.
 */
export function readSetting(key: string): string | null {
  const saved = document.cookie.split("; ").find((c) => c.startsWith(`${key}=`));
  return saved ? decodeURIComponent(saved.slice(key.length + 1)) : localStorage.getItem(key);
}

export function writeSetting(key: string, value: string) {
  localStorage.setItem(key, value);
  const { hostname, protocol } = window.location;
  const ours = hostname === MAIN_HOST || hostname.endsWith(`.${MAIN_HOST}`);
  // oxlint-disable-next-line unicorn/no-document-cookie
  document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax${
    ours ? `; domain=${MAIN_HOST}` : ""
  }${protocol === "https:" ? "; secure" : ""}`;
}
