import { Given } from "./shared-af172d5b.js";
export type NodeHandler = (req: any, res: any, next?: (error?: unknown) => void) => Promise<void>;
/**
 * For Node's `(req, res)`: Express, Connect, NestJS, Koa and `node:http`. The
 * request goes to `auth`, with the session the app put on it.
 *
 * ```ts
 * import { studio } from 'stroke-studio/node'
 *
 * createServer(studio({ db, password })).listen(3000)
 * ```
 */
export declare function studio(options?: Given): NodeHandler;
/** The same, under the name it had first. */
export declare const toNodeHandler: typeof studio;
/** Express cuts the route off `url`, and keeps the whole in `originalUrl`. */
export declare function toRequest(req: any, res: any, parsed?: unknown): Promise<Request>;
export declare function send(res: any, r: Response): Promise<void>;