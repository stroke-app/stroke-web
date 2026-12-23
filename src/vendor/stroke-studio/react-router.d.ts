import { Mountable } from "./shared-af172d5b.js";
type Handle = (args: {
  request: Request;
}) => Promise<Response>;
/**
 * For React Router in framework mode, as a resource route for `studio/*`:
 *
 * ```ts
 * const { loader, action } = toReactRouterHandler(studio)
 * export { loader, action }
 * ```
 *
 * On two lines, because its compiler refuses `export const { loader }`.
 */
export declare function toReactRouterHandler(studio: Mountable): {
  loader: Handle;
  action: Handle;
};
export {};