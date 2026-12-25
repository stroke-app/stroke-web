import { EventHandlers, Given } from "./shared-af172d5b.js";
/**
 * For SolidStart, in `src/routes/studio/[...path].ts`:
 *
 * ```ts
 * import { studio } from 'stroke-studio/solid-start'
 *
 * export const { GET, POST } = studio({ db, password })
 * ```
 *
 * That route doesn't answer `/studio` itself, so next to it goes an `index.ts`
 * with `export { GET, POST } from './[...path]'`.
 */
export declare const studio: (options?: Given) => EventHandlers;
/** The same, under the name it had first. */
export declare const toSolidStartHandler: typeof studio;