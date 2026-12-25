import { EventHandlers, Given } from "./shared-af172d5b.js";
/**
 * For SvelteKit, in `src/routes/studio/[...path]/+server.ts`:
 *
 * ```ts
 * import { studio } from 'stroke-studio/svelte-kit'
 *
 * export const { GET, POST } = studio({ db, password })
 * ```
 */
export declare const studio: (options?: Given) => EventHandlers;
/** The same, under the name it had first. */
export declare const toSvelteKitHandler: typeof studio;