import { Given } from "./shared-af172d5b.js";
export type FastifyPlugin = (app: any, options: unknown, done: () => void) => void;
/**
 * For Fastify, and NestJS on Fastify. Fastify's request goes to `auth`, with
 * what its plugins put there.
 *
 * ```ts
 * import { studio } from 'stroke-studio/fastify'
 *
 * app.register(studio({ db, password }), { prefix: '/studio' })
 * ```
 */
export declare function studio(options?: Given): FastifyPlugin;
/** The same, under the name it had first. */
export declare const toFastifyPlugin: typeof studio;