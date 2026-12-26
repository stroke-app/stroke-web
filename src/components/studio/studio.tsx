import { useEffect, useEffectEvent, useRef } from "react";

import { homeOf } from "#/lib/hosts";
import { joinPresence } from "#/lib/relay/presence";
import type { Session } from "#/lib/studio-bridge";
import { transport } from "#/lib/studio-transport";
import { mountStudio, type ApiError } from "#/vendor/stroke-studio/client";

/** Why it didn't open, in terms of the command or the person that shares it. */
function trouble(error: ApiError, shared: boolean) {
  if (!error.offline)
    return {
      title: shared ? "The shared studio said no" : "The bridge said no",
      text: error.message,
    };
  if (shared)
    return {
      title: "This shared studio is offline",
      text: "Whoever shared it stopped sharing, or their computer is offline. It comes back on this same link when they share again.",
    };
  const safari =
    /Safari\//.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent);
  return {
    title: "Can't reach your database",
    text: safari
      ? "Safari blocks secure pages from talking to programs on your own computer. Open this link in Chrome, Edge or Firefox, or use the desktop app."
      : "The studio talks to your database through npx strokedb running in your terminal. If you stopped it, start it again: it opens a fresh link.",
  };
}

/**
 * The studio from `stroke-studio`, on this page's connection. It is not React:
 * it draws into the element and takes itself out again.
 */
export function Studio({ session, onLeave }: { session: Session; onLeave: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const leave = useEffectEvent(onLeave);
  useEffect(() => {
    const shared = session.kind === "relay";
    const people = shared ? joinPresence(session.relay, session.key) : null;
    const unmount = mountStudio(box.current!, {
      transport: transport(session),
      session: shared ? session.relay : session.token.slice(0, 8),
      theme: document.documentElement.classList.contains("light") ? "light" : "dark",
      open: session.open,
      home: homeOf(window.location),
      live: people?.live,
      links: [{ label: "Get the desktop app", href: "/download" }],
      leave: { label: "Close the studio", run: () => leave() },
      trouble: (e) => trouble(e, shared),
    });
    return () => {
      unmount();
      people?.leave();
    };
  }, [session]);
  return <div ref={box} className="studio-page h-dvh" />;
}
