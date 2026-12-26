import { MAIN_HOST } from "#/lib/hosts";

/** Better Auth puts this in front of its cookies' names. */
export const COOKIE_PREFIX = "stroke";

const OLD = "__Secure-better-auth.session_token";
const NEW = `__Secure-${COOKIE_PREFIX}.session_token`;
const WEEK = 60 * 60 * 24 * 7;

/**
 * Sign-ins used to be kept for stroke.click alone, so sdk.stroke.click and the
 * others said "Sign in" to people who had. The cookie now covers them all, under
 * a new name: next to an old one with the same name, the browser would send both
 * and the old one would win. This moves an old sign-in over, so nobody has to
 * sign in again.
 *
 * The signature covers the value and not the name, so the value moves as it is.
 */
export function moveSession(request: Request): {
  request: Request;
  finish: (response: Response) => Response;
} {
  const same = { request, finish: (response: Response) => response };
  if (new URL(request.url).hostname !== MAIN_HOST) return same;
  const cookies = (request.headers.get("cookie") ?? "").split(/;\s*/);
  const old = cookies.find((c) => c.startsWith(`${OLD}=`));
  if (!old) return same;

  const value = old.slice(OLD.length + 1);
  const moved = cookies.some((c) => c.startsWith(`${NEW}=`));
  const headers = new Headers(request.headers);
  headers.set(
    "cookie",
    [...cookies.filter((c) => c !== old), ...(moved ? [] : [`${NEW}=${value}`])].join("; "),
  );
  return {
    request: new Request(request, { headers }),
    finish: (response) => {
      const out = new Response(response.body, response);
      out.headers.append(
        "Set-Cookie",
        `${OLD}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
      );
      // A sign-in, a sign-out or a refresh in this very answer has the last word.
      const said = response.headers.getSetCookie().some((c) => c.startsWith(`${NEW}=`));
      if (!moved && !said)
        out.headers.append(
          "Set-Cookie",
          `${NEW}=${value}; Domain=${MAIN_HOST}; Path=/; Max-Age=${WEEK}; HttpOnly; Secure; SameSite=Lax`,
        );
      return out;
    },
  };
}
