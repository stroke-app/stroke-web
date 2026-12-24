import { EventHandlers, Mountable } from "./shared-af172d5b.js";
/**
 * For SolidStart, in `src/routes/studio/[...path].ts`:
 *
 * ```ts
 * export const { GET, POST } = toSolidStartHandler(studio)
 * ```
 *
 * That route doesn't answer `/studio` itself, so next to it goes an `index.ts`
 * with `export { GET, POST } from './[...path]'`.
 */
export declare const toSolidStartHandler: (studio: Mountable) => EventHandlers;