/**
 * For Express, Connect and NestJS:
 *
 * ```ts
 * import { studio } from 'stroke-studio/express'
 *
 * app.use('/studio', studio({ db, password }))
 * ```
 *
 * @module
 */
import { NodeHandler, studio } from "./node.js";
export { type NodeHandler, studio };