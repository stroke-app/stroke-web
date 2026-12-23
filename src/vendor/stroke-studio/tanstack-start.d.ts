import { EventHandlers, Mountable } from "./shared-af172d5b.js";
/**
 * For TanStack Start, in `src/routes/studio.$.ts`:
 *
 * ```ts
 * export const Route = createFileRoute('/studio/$')({ server: { handlers: toTanStackStartHandler(studio) } })
 * ```
 */
export declare const toTanStackStartHandler: (studio: Mountable) => EventHandlers;