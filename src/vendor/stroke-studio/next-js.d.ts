import { Mountable } from "./shared-af172d5b.js";
type Handle = (request: Request, context: any) => Promise<Response>;
/**
 * For Next.js, in `app/studio/[[...path]]/route.ts`:
 *
 * ```ts
 * export const { GET, POST } = toNextJsHandler(studio)
 * ```
 */
export declare function toNextJsHandler(studio: Mountable): {
  GET: Handle;
  POST: Handle;
};
export {};