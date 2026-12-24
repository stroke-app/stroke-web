import { EventHandlers, Mountable } from "./shared-af172d5b.js";
/**
 * For SvelteKit, in `src/routes/studio/[...path]/+server.ts`:
 *
 * ```ts
 * export const { GET, POST } = toSvelteKitHandler(studio)
 * ```
 */
export declare const toSvelteKitHandler: (studio: Mountable) => EventHandlers;