import { EventHandlers, Given } from "./shared-af172d5b.js";
/**
 * For TanStack Start, in `src/routes/studio.$.ts`:
 *
 * ```ts
 * import { studio } from 'stroke-studio/tanstack-start'
 *
 * export const Route = createFileRoute('/studio/$')({ server: { handlers: studio({ db, password }) } })
 * ```
 */
export declare const studio: (options?: Given) => EventHandlers;
/** The same, under the name it had first. */
export declare const toTanStackStartHandler: typeof studio;