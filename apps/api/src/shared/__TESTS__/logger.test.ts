import { describe, expect, it } from "bun:test";
import { Writable } from "node:stream";
import { Hono } from "hono";
import { pinoLogger } from "hono-pino";
import { pino } from "pino";
import { envBinding } from "../logger";

function captureLines() {
  const lines: string[] = [];
  const destination = new Writable({
    write(chunk, _encoding, done) {
      lines.push(String(chunk).trim());
      done();
    },
  });

  return { lines, destination };
}

describe("logger", () => {
  it("writes the environment once on every request line", async () => {
    const { lines, destination } = captureLines();
    const logger = pino(envBinding, destination);
    const app = new Hono().use(pinoLogger({ pino: logger })).get("/", (c) => {
      c.var.logger.info("in route");
      return c.text("ok");
    });

    await app.request("/");

    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line.match(/"env":/g)).toHaveLength(1);
  });
});
