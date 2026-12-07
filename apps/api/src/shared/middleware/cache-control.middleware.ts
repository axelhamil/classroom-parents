import { createMiddleware } from "hono/factory";

const PRIVATE_NO_STORE = "private, no-store";

const KEEPS_OUT_OF_SHARED_CACHES = /\b(public|private|no-store)\b/i;

/**
 * The `Cache-Control` a response leaves with: none → `private, no-store`; a policy that
 * never says who may store it (`no-cache`, `max-age=60`) → the same policy made `private`;
 * an explicit `public`, `private` or `no-store` is the route's own decision and stays.
 *
 * Why: what the api answers is a parent's data (session, children, deadlines). Without a
 * header the host labels it `public, max-age=0, must-revalidate`, and a school network
 * runs shared proxies that may then keep one family's answer for another.
 */
export function privateCacheControl(current: string | null): string {
  if (!current) return PRIVATE_NO_STORE;
  if (KEEPS_OUT_OF_SHARED_CACHES.test(current)) return current;

  return `private, ${current}`;
}

/**
 * Applies {@link privateCacheControl} to every response that went through it, error
 * responses included. A route that is truly public (a probe) is mounted before it, or
 * says `public` itself.
 */
export const privateCacheByDefault = createMiddleware(async (c, next) => {
  await next();

  c.header("Cache-Control", privateCacheControl(c.res.headers.get("Cache-Control")));
});
