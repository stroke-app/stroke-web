import { FRAME, GUTTER } from "#/components/page";
import { SPONSORS } from "#/lib/sponsors";
import { cn } from "#/lib/utils";

/** The sponsors' logos, on every page above the footer. Nothing while there are none. */
export function SponsorLogos() {
  if (SPONSORS.length === 0) return null;
  return (
    <section aria-label="Sponsors" className={cn(FRAME, GUTTER, "pb-24 text-center")}>
      <p className="text-[14px] text-faint">Sponsored by</p>
      <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
        {SPONSORS.map((s) => (
          <li key={s.name}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener sponsored"
              className="text-[17px] font-medium transition-opacity duration-150 hover:opacity-70"
            >
              {s.logo ? <img src={s.logo} alt={s.name} className="max-h-10" /> : s.name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
