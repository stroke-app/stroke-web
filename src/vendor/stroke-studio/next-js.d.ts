import { Given } from "./shared-af172d5b.js";
type Handle = (request: Request, context: any) => Promise<Response>;
/**
 * For Next.js, in `app/studio/[[...path]]/route.ts`:
 *
 * ```ts
 * import { studio } from 'stroke-studio/next-js'
 *
 * export const { GET, POST } = studio({ db, password })
 * ```
 */
export declare function studio(options?: Given): {
  GET: Handle;
  POST: Handle;
};
/** The same, under the name it had first. */
export declare const toNextJsHandler: typeof studio;
export {};