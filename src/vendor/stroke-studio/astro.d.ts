import { EventHandlers, Mountable } from "./shared-af172d5b.js";
/**
 * For Astro, in `src/pages/studio/[...path].ts`:
 *
 * ```ts
 * export const prerender = false
 * export const { GET, POST } = toAstroHandler(studio)
 * ```
 */
export declare const toAstroHandler: (studio: Mountable) => EventHandlers;