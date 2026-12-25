import { EventHandlers, Given } from "./shared-af172d5b.js";
/**
 * For Astro, in `src/pages/studio/[...path].ts`:
 *
 * ```ts
 * import { studio } from 'stroke-studio/astro'
 *
 * export const prerender = false
 * export const { GET, POST } = studio({ db, password })
 * ```
 */
export declare const studio: (options?: Given) => EventHandlers;
/** The same, under the name it had first. */
export declare const toAstroHandler: typeof studio;