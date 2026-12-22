import { importKey, openSealed, seal, type Sealed } from "#/lib/relay/relay-crypto";
import { ApiError, type Transport } from "#/vendor/stroke-studio/client";

import type { LocalSession, RelaySession, Session } from "./studio-bridge";

/** Apart from studio-bridge.ts so the page without a session doesn't load the studio. */

/** Calls through the relay: sealed with the link's key, opened on the sharing machine. */
function relay(s: RelaySession): Transport {
  const keyP = importKey(s.key);
  return async (name, body, signal) => {
    const key = await keyP;
    let res: Response;
    try {
      res = await fetch(`/api/relay/${s.relay}/call`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(await seal(key, { path: `/${name}`, body })),
        signal,
      });
    } catch (e) {
      if (signal?.aborted) throw e;
      throw new ApiError("Can't reach stroke.click.", 0, {}, true);
    }
    const data = (await res.json().catch(() => ({}))) as Partial<Sealed> & {
      error?: string;
      offline?: boolean;
    };
    if (!res.ok || !data.iv || !data.ct)
      throw new ApiError(
        data.error || `Relay error ${res.status}`,
        res.status,
        {},
        res.status === 503 || !!data.offline,
      );
    let reply: { status: number; data?: unknown; error?: string };
    try {
      reply = await openSealed(key, data as Sealed);
    } catch {
      throw new ApiError("This link's key doesn't match the shared studio.");
    }
    if (reply.status !== 200)
      throw new ApiError(reply.error || `Error ${reply.status}`, reply.status);
    return reply.data;
  };
}

function local(s: LocalSession): Transport {
  return async (name, body, signal) => {
    let res: Response;
    try {
      res = await fetch(`${s.bridge}/${name}`, {
        method: "POST",
        headers: { authorization: `Bearer ${s.token}`, "content-type": "application/json" },
        body: JSON.stringify(body),
        signal,
      });
    } catch (e) {
      if (signal?.aborted) throw e;
      throw new ApiError("The bridge isn't answering.", 0, {}, true);
    }
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) throw new ApiError(data.error || `Bridge error ${res.status}`, res.status, data);
    return data;
  };
}

export const transport = (s: Session): Transport => (s.kind === "relay" ? relay(s) : local(s));
