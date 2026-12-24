import { Mountable } from "./shared-af172d5b.js";
export type FastifyPlugin = (app: any, options: unknown, done: () => void) => void;
/**
 * For Fastify, and NestJS on Fastify. Fastify's request goes to `auth`, with
 * what its plugins put there.
 *
 * ```ts
 * app.register(toFastifyPlugin(studio), { prefix: '/studio' })
 * ```
 */
export declare function toFastifyPlugin(studio: Mountable): FastifyPlugin;