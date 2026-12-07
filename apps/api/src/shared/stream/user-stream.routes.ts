import type { Option } from "@packages/ddd-kit";
import type { RouteEnv, RouteGuards } from "@packages/http/route-guards";
import { raceWithTimeout } from "@packages/outbox/race-with-timeout";
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import type { NotificationStreamHub } from "../services/notification-stream-hub";

export const STREAM_PING_MS = 25_000;

export interface UserStreamRoutesDeps {
  routeGuards: RouteGuards;
  NotificationStreamHub: Pick<NotificationStreamHub, "subscribe" | "start">;
  streamMaxLifetimeMs: Option<number>;
}

export function createUserStreamRoutes(deps: UserStreamRoutesDeps, pingMs = STREAM_PING_MS) {
  const { routeGuards: g, NotificationStreamHub: hub } = deps;

  return new Hono<RouteEnv>().get("/", g.requireAuth, async (c) => {
    const userId = g.currentUserId(c);
    await hub.start();

    return streamSSE(c, async (stream) => {
      const ended = Promise.withResolvers<void>();
      stream.onAbort(ended.resolve);
      const unsubscribe = hub.subscribe(
        userId,
        (message) => {
          void stream.writeSSE({ data: JSON.stringify(message) });
        },
        ended.resolve,
      );
      const ping = setInterval(() => {
        void stream.writeSSE({ event: "ping", data: "" });
      }, pingMs);

      await deps.streamMaxLifetimeMs
        .map((lifetimeMs) => raceWithTimeout(ended.promise, lifetimeMs, () => undefined))
        .unwrapOr(ended.promise);
      clearInterval(ping);
      unsubscribe();
    });
  });
}
