/**
 * How `/studio` reaches a database: the local bridge `npx strokedb` runs
 * (stroke/cli/src/bridge.js), or a shared one through the relay. The page gets
 * the address and a session token in the URL fragment, which never reaches our
 * server; the session moves to sessionStorage and the fragment is cleared, so
 * it isn't left in the address bar or in history.
 */

/** This machine's bridge (`npx strokedb`), or a shared one through the relay. */
/** `open`: a table to show first, `schema.table` or a bare name (from an agent's link). */
export type LocalSession = { kind?: "local"; bridge: string; token: string; open?: string };
export type RelaySession = { kind: "relay"; relay: string; key: string; open?: string };
export type Session = LocalSession | RelaySession;

/** Room ids, as the relay accepts them. */
const ROOM_RE = /^[A-Za-z0-9_-]{22,64}$/;
const KEY_RE = /^[A-Za-z0-9_-]{43}$/;

const KEY = "stroke-studio-session";

/** Only a loopback http address is accepted: a link can't point the page elsewhere. */
export function isLoopbackBridge(url: string) {
  try {
    const u = new URL(url);
    return (
      u.protocol === "http:" &&
      (u.hostname === "127.0.0.1" || u.hostname === "localhost") &&
      u.pathname === "/" &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}

/** The session from the fragment (then cleared) or from this tab's storage. */
export function takeSession(): Session | null {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const bridge = hash.get("bridge");
  const token = hash.get("token");
  const relay = hash.get("relay");
  const key = hash.get("key");
  const fromHash: Session | null =
    relay && key && ROOM_RE.test(relay) && KEY_RE.test(key)
      ? { kind: "relay", relay, key }
      : bridge && token && isLoopbackBridge(bridge)
        ? { kind: "local", bridge: new URL(bridge).origin, token }
        : null;
  if (fromHash) {
    const s = fromHash;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      // private mode: the session lasts until the tab reloads
    }
    history.replaceState(null, "", window.location.pathname + window.location.search);
    // The table to show first is for this load only, not every reload.
    const open = hash.get("open")?.trim();
    // eslint-disable-next-line no-control-regex
    return open && open.length <= 200 && !/[\u0000-\u001f]/.test(open) ? { ...s, open } : s;
  }
  try {
    const raw = sessionStorage.getItem(KEY);
    const s = raw ? (JSON.parse(raw) as Session) : null;
    if (!s) return null;
    if (s.kind === "relay") return ROOM_RE.test(s.relay) && KEY_RE.test(s.key) ? s : null;
    return isLoopbackBridge(s.bridge) && typeof s.token === "string" ? s : null;
  } catch {
    return null;
  }
}

export function forgetSession() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // nothing stored
  }
}
