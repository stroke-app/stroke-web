import { cn } from "#/lib/utils";

/**
 * The site's list layout: what a group is on the left, its content on the
 * right, both starting on the page's own edges. Posts, the changelog, the
 * roadmap and the blog list share it, so text sits in the same place on each.
 */
export const SPLIT = "grid gap-x-16 gap-y-6 lg:grid-cols-[16rem_minmax(0,1fr)]";

/** The width text is read at in the right column. */
export const MEASURE = "min-w-0 max-w-[44rem]";

/** A choice between views of a page, as plain text. */
export const TAB =
  "rounded-sm text-[17px] font-medium text-faint transition-colors duration-150 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function SplitHeading({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cn("text-[1.5rem] leading-[1.2] tracking-[-0.035em]", className)}>{children}</h2>
  );
}
