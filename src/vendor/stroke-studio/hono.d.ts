import { Given } from "./shared-af172d5b.js";
/**
 * For Hono. Its context goes to `auth` and `db`, with what your middleware put there:
 *
 * ```ts
 * import { studio } from 'stroke-studio/hono'
 *
 * app.all('/studio/*', studio({ db, password }))
 * ```
 */
export declare function studio(options?: Given): (c: any) => Promise<Response>;