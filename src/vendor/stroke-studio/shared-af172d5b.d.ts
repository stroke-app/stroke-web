import { Studio } from "./studio-8965c8fa.js";
/** What an integration needs: a studio, or a reference. */
export type Mountable = Pick<Studio, "handler">;
/** For frameworks whose routes get one event with the web `Request` on it. The event goes to `auth`, with the session the app put there. */
export interface EventHandlers {
  GET: (event: {
    request: Request;
  }) => Promise<Response>;
  POST: (event: {
    request: Request;
  }) => Promise<Response>;
}