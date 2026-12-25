import { Given } from "./shared-af172d5b.js";
type Handle = (args: {
  request: Request;
}) => Promise<Response>;
/**
 * For React Router in framework mode, as a resource route for `studio/*`:
 *
 * ```ts
 * const { loader, action } = studio({ db, password })
 * export { loader, action }
 * ```
 *
 * On two lines, because its compiler refuses `export const { loader }`.
 */
export declare function studio(options?: Given): {
  loader: Handle;
  action: Handle;
};
/** The same, under the name it had first. */
export declare const toReactRouterHandler: typeof studio;
export {};