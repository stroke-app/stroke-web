import { Studio, StudioOptions } from "./studio-781d471e.js";
/** A studio or a reference that is made already. */
type Mountable = Pick<Studio, "handler">;
/** What every `studio()` takes: options, a studio or reference made elsewhere, or nothing, for `DATABASE_URL` and `STUDIO_PASSWORD`. */
export type Given<Context = any> = StudioOptions<Context> | Mountable;
/** For frameworks whose routes get one event with the web `Request` on it. The event goes to `auth`, with the session the app put there. */
export interface EventHandlers {
  GET: (event: {
    request: Request;
  }) => Promise<Response>;
  POST: (event: {
    request: Request;
  }) => Promise<Response>;
}
export {};