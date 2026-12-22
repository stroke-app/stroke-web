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
    <div className="studio-page relative h-[640px] max-h-[82vh] overflow-hidden rounded-[24px] bg-card">
      <div ref={box} className="h-full" />
      {state !== "on" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <button
            type="button"
            className={siteButton({ size: "lg" })}
            disabled={state === "loading"}
            onClick={() => void start()}
          >
            {state === "loading" ? "Opening" : "Open the studio here"}
          </button>
          <p
            className="mt-4 max-w-[34rem] text-[15px] text-pretty text-muted-foreground"
            role="status"
          >
            {state === "failed"
              ? "It didn't load. Check the connection and press the button again."
              : "A made-up coffee shop in SQLite, running in this tab. Edit rows, run SQL, open the diagram. Closing the page throws it away."}
          </p>
        </div>
      )}
    </div>
  );
}
