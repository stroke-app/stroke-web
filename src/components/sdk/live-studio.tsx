import { useEffect, useRef, useState } from "react";

import { siteButton } from "#/components/page";

/**
 * The real studio over a real SQLite, both in this tab. It loads when asked
 * for: the page around it stays light for people who came to read.
 */
export function LiveStudio() {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"off" | "loading" | "on" | "failed">("off");
  const stop = useRef<(() => void) | null>(null);
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      stop.current?.();
    };
  }, []);

  const start = async () => {
    setState("loading");
    try {
      const [{ openDemo }, { mountStudio }] = await Promise.all([
        import("./demo-db"),
        import("#/vendor/stroke-studio/client"),
      ]);
      const transport = await openDemo();
      if (gone.current) return;
      stop.current = mountStudio(box.current!, {
        transport,
        store: "stroke-sdk-demo",
        open: "customers",
        address: false,
        theme: document.documentElement.classList.contains("light") ? "light" : "dark",
      });
      setState("on");
    } catch {
      setState("failed");
    }
  };

  return (
    <figure>
      <div className="studio-page relative h-[640px] max-h-[82vh] overflow-hidden rounded-[24px] bg-card">
        <div ref={box} className="h-full" />
        {state !== "on" && (
          <div className="absolute inset-0 grid place-items-center">
            {/* The same shop as it will look, so opening it only makes it real. */}
            {(["light", "dark"] as const).map((t) => (
              <img
                key={t}
                src={`/shots/sdk-demo-${t}.webp`}
                alt=""
                width={2080}
                height={1280}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 size-full object-cover object-left-top opacity-60 ${t === "light" ? "dark:hidden" : "hidden dark:block"}`}
              />
            ))}
            <button
              type="button"
              className={`relative ${siteButton({ size: "lg" })}`}
              disabled={state === "loading"}
              onClick={() => void start()}
            >
              {state === "loading" ? "Opening" : "Open the studio here"}
            </button>
          </div>
        )}
      </div>
      <figcaption
        className="mx-auto mt-5 max-w-[44rem] px-6 text-center text-[15px] text-pretty text-muted-foreground"
        role="status"
      >
        {state === "failed"
          ? "It didn't load. Check the connection and press the button again."
          : "A made-up coffee shop in SQLite, running in this tab. Edit rows, run SQL, open the diagram. Closing the page throws it away."}
      </figcaption>
    </figure>
  );
}
