import { describe, expect, it } from "bun:test";
import { AppErrorException } from "@packages/ddd-kit";
import { mockInstrumentation } from "@packages/test/bun/instrumentation";
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { privateCacheByDefault } from "../middleware/cache-control.middleware";
import { createErrorHandler } from "../middleware/error.middleware";

function makeApp() {
  const app = new Hono();
  app.onError(createErrorHandler(mockInstrumentation()));
  app.get("/livez", (c) => c.json({ status: "pass" }));
  app.use("*", privateCacheByDefault);

  return app
    .get("/me", (c) => c.json({ id: "u1" }))
    .get("/feed.ics", (c) =>
      c.body("BEGIN:VCALENDAR", 200, { "Cache-Control": "private, max-age=900" }),
    )
    .get("/export", (c) => c.json({}, 200, { "Cache-Control": "no-store" }))
    .get("/logo", (c) => c.body("", 200, { "Cache-Control": "public, max-age=60" }))
    .get("/stream", (c) => streamSSE(c, async (stream) => stream.writeSSE({ data: "hi" })))
    .get("/missing", () => {
      throw new AppErrorException({ code: "CHILD_NOT_FOUND", message: "absent" });
    })
    .get("/raw", () => new Response("auth", { headers: { "Set-Cookie": "a=1" } }));
}

async function cacheControlOf(path: string) {
  const res = await makeApp().request(path);
  return res.headers.get("Cache-Control");
}

describe("privateCacheByDefault", () => {
  it("given a response with no policy, when it leaves, then it is private and never stored", async () => {
    expect(await cacheControlOf("/me")).toBe("private, no-store");
  });

  it("given an error response, when it leaves, then it is private and never stored", async () => {
    expect(await cacheControlOf("/missing")).toBe("private, no-store");
  });

  it("given a Response built by a library, when it leaves, then it is private and keeps its cookies", async () => {
    const res = await makeApp().request("/raw");

    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("Set-Cookie")).toBe("a=1");
  });

  it("given a policy that never says who may store it, when it leaves, then it becomes private", async () => {
    expect(await cacheControlOf("/stream")).toBe("private, no-cache");
  });

  it("given a route's own private, no-store or public policy, when it leaves, then it is kept", async () => {
    expect(await cacheControlOf("/feed.ics")).toBe("private, max-age=900");
    expect(await cacheControlOf("/export")).toBe("no-store");
    expect(await cacheControlOf("/logo")).toBe("public, max-age=60");
  });

  it("given a probe mounted before it, when it answers, then the middleware leaves it alone", async () => {
    expect(await cacheControlOf("/livez")).toBeNull();
  });
});
