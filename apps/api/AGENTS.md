# API rules

Hono on Bun, Clean Architecture + DDD, vertical-slice modules, inwire DI, BetterAuth, Drizzle. Auto-loaded under `apps/api/`. Cross-cutting rules: `/CLAUDE.md`. Package contracts it builds on: `packages/ddd-kit`, `packages/drizzle`, `packages/events`, `packages/outbox`, `packages/http` (each has its own `CLAUDE.md`).

**Subsystem detail lives in skills: invoke the one you need instead of guessing:**

| Skill | Covers |
|---|---|
| `auth-server` | BetterAuth singleton, request pipeline, rate-limit, CSRF, cookies, login hooks |
| `events-outbox` | transactional outbox, BetterAuth event bridge |
| `email-delivery` | email queue, delivery worker, Resend |
| `feature-slice` | implementing a story end to end once acceptance criteria exist |

## Layout

```
apps/api/src/
  shared/                       Cross-cutting infra (no business), see "Shared kernel" below
  modules/<context>/            One bounded context still hosted by the api (`health`, `rgpd`); new business modules go to `modules/` at the repo root
  container.ts                  Composition root: `.add()` cross-cutting + `.addModule()` per context + `.build()`
  composition/
    settings.ts                 `apiSettings(env)`: env mapped once onto each module's typed settings
    route-guards.ts             `routeGuards`: the `RouteGuards` of `@packages/http` built from `shared/middleware`
    bindings.ts                 one adapter per port a module declares towards another (`<port>For(service)`)
    llm.ts                      `ILanguageModel`: the `packages/llm` decorators composed around the provider, from `llmSettings`
    delivery.ts                 `runtimeModule` (stream hub, background work) and `deliveryModule` (relay factory, dispatcher, delivery drain, clock), the bindings whose lifetime depends on the execution mode
    fake-bindings.ts            `FAKE_PROVIDERS=1`: overrides Google, Classroom, the extractor and web push with `dev/fake-providers.ts`, imported dynamically so the prod boot never loads it
  workers/                      one pass of each job (sync, alert dispatch and the Sunday digest, rgpd sweep, email, outbox, model call journal and event history retention) as a `Job` with a typed outcome; `index.ts` loops them, `clock.ts` runs them once for `/internal/*`; one tick never overlaps the next
  dev/                          fakes over the French dataset of `@modules/extraction/eval/classroom-dataset`, local database only
  auth.ts                       BetterAuth singleton, deliberate exception to the modules rule (config-as-code, the lib owns the model), mounted on `/api/auth/*`
  app.ts                        `Hono` construction, middleware, chained `.route()` mounts, `export const routes` / `export type AppType`. No server boot.
  index.ts                      Process entry: `Bun.serve()` handle kept on `globalThis` for `bun --hot`, worker starts, ordered shutdown steps
  request-driven.ts             Function entry: `createRequestDrivenApp(platform)` returns `{ fetch }` for `export default`, starts no loop
  vercel-function.ts            Vercel binding of it (`waitUntil`, platform client IP, `attachDatabasePool`); `vercel-env.ts` sets the function's env defaults; bundled by `scripts/vercel-build.ts` behind `api/index.js`
  shared/stream/                `GET /stream`: per-user SSE fed by the outbox relay `user-stream-relay` through `pg_notify`
  client.ts                     `hcWithType` factory, `hc<AppType>`
```

**Module boundary.** Within a module, layers import inwards (`infrastructure/` → `application/` → `domain/`). Modules never import each other, not even ports: they talk through domain events or a port the host binds. Enforced by `pnpm check:boundaries` (`.dependency-cruiser.cjs`). `module.ts` is imported only by `container.ts`, routes only by `app.ts`; re-exporting routes from `module.ts` recreates the cycle `module → routes → container → module`.

**Removability.** Trashing a module plus its `.addModule()` and `app.route()` lines must leave `tsc` pointing at every other line that named it.

## Execution modes

One composition root (`container.ts`, `app.ts`), two entries; the mode is the entry, never an `if` in the code.

- **Process** (`index.ts`): the outbox dispatcher listens, the email worker polls, `workers/` loop, `BackgroundWork` is awaited at shutdown.
- **Request-driven** (`request-driven.ts`, deployed on Vercel through `vercel-function.ts`): the platform passes `waitUntil`, the client address it vouches for and a hook that receives each database pool. After the response, the function awaits the work the request deferred, then, if the request may have written, drains the outbox then the email queue (`DeliveryDrain`). The external clock calls `/internal/tick` (producers, then outbox, then emails, each with a reserved share of the budget) and `/internal/sweep` (bearer `CRON_SECRET`, unset = 404, only failed attempts spend the rate limit); the stream hub listens on the first stream only, and a stream ends at `STREAM_MAX_LIFETIME_MS`. Past the per-user cap a new stream evicts that user's oldest, never refuses: the platform does not tell a function that its client left, so a closed tab stays subscribed until its lifetime and a refusal would lock a reloading parent out. **Why**: a function runs only while it answers, so nothing may wait for a loop; every job body is the one the loops run, so the two modes cannot drift.
- Work that outlives a response goes through `IBackgroundWork.defer`, never a bare floating promise. **Why**: the process awaits it at shutdown and the function hands it to `waitUntil`; a floating promise is killed with the function and its error is lost.
- **Migrations run in the build, never at boot**: `scripts/vercel-build.ts` migrates only when `VERCEL_ENV=production`, against `DATABASE_URL_DIRECT`, and a failure fails the deployment. **Why**: a function has no start command, and a boot that migrates would run once per cold instance and on previews.
- `Bun`-only APIs stay in `index.ts`, `sentry-*` (`@sentry/bun`) and the dev scripts; anything the request path reaches uses web or Node APIs.

## Module anatomy

The contract of a business module (anatomy, prerequisites, routes as factories) is `modules/CLAUDE.md`. The api-hosted modules follow it: `application/{ports,services,dto,config}`, `infrastructure/repositories`, `routes.ts` as `create<Name>Routes(deps)`, `module.ts` as `defineModule<<Name>Prerequisites>()`, tests under `__TESTS__/`.

**Do I need an aggregate?** The rule fits in `array.includes()`, `count(*)` or a config lookup → infra orchestration (`<Noun>Service`), stay flat. An entity has an invariant only it can enforce → aggregate. SQL counts are not invariants. Primitives: `packages/ddd-kit/CLAUDE.md`.

**Layer purity.** Domain imports only `@packages/ddd-kit` and `zod`. Application imports only those plus its own ports and types, never `@packages/drizzle`, `better-auth` or a provider type. **Why**: a use case importing a provider type survives a swap only by accident, which is what ports exist to prevent.

## Shared kernel (`shared/`)

Cross-cutting infra, no business; the rule is where a new file goes.

- `middleware/`: auth session, error handler, HTTP logger, rate-limit factory + policies + trusted-proxy IP, CSRF Origin allowlist, cache policy.
- **Every response is `private`, `no-store` unless its route decides otherwise** (`privateCacheByDefault`, mounted right after the probes, which stay public). A route sets its own `Cache-Control` only with `private` or `no-store` (the calendar feed keeps `private, max-age=900`); a policy without either is made `private`. **Why**: the answers are a family's data, the host labels a header-less response `public`, and school networks run shared proxies.
- `ports/` + `services/`: cross-context ports (captcha, health, rate limiter) and the impls no module owns, plus the instrumentation impls and `notification-stream-hub.ts` (per-user SSE fan-out over Postgres `LISTEN`).
- `auth/unit-of-work-adapter.ts`: `asUnitOfWork`, which hands BetterAuth a `db` whose transactions are outermost units of work.
- `surface/`: back↔front route parity: live route table from `app.ts`, front `api.*.$method` call-site scan, `route-map.ts` with the intent of every route; `surface-parity.test.ts` fails on drift.
- `aead.ts` (XChaCha20-Poly1305 with HKDF sub-keys), `error-serializer.ts` (the logger's `err` serializer, see "Logging & error handling"), `request-context.ts` (request-scoped ALS: request id and trusted-proxy client IP, for BetterAuth hooks that have no Hono context), `shutdown.ts` (steps in series, each raced against its timeout, a global deadline).
- `env.ts`, `logger.ts`: process-level singletons. `env-schema.ts` holds the schema and the keys production requires, free of side effects; `env-bounds.ts` holds the cross-field refinements (lease vs budget, hosts, trusted proxies) so a test can call them without a full `.env`.

**Port placement.** The decisor is who consumes the port: two contexts or pure transport (email, push) → `shared/ports/`; one context with orchestration above it → `modules/<x>/application/ports/`. Promote on the second consumer, demote when it disappears.

## DI (inwire)

A module states what it needs in `<Name>Prerequisites` and what it adds through `.add()`; `container.ts` chains `.addModule(...)`, and inwire refuses at compile time a module whose prerequisites are not on the builder yet.

1. **`defineModule<<Name>Prerequisites>()` with its explicit generic**, never a global augmentation. **Why**: a module typed against everything sees every key, so its real dependencies are invisible and it cannot be type-checked on its own.
2. **Every host binding a module receives lives in `composition/`** (env → typed settings in `settings.ts`), and `app.ts` hands each route factory `di.scope({ routeGuards, ... })` with the host pieces a route needs beyond the container. **Why**: the wiring of every context reads in one folder.
3. **`scope`, never `extend`**: `extend` copies the resolved cache, so a stateful binding resolved after it would exist twice.
4. **All deps via DI**; never `new` a collaborator outside the container. A route reads `deps`, a test passes a plain `deps` object (`openRouteGuards()` from `@packages/http/testing/route-guards`).
5. **Group the host bindings a module needs into one `defineModule`** (`agendaPorts` in `container.ts`) instead of chaining more `.add()` on the root. **Why**: each chained `.add()` nests the builder type one level deeper and the root sits at TypeScript's instantiation limit; one more surfaces as TS2589 on `di.scope` in `app.ts`, while an `.addModule()` costs one level for all its bindings.
6. **When grouping is not enough, the module gets a container of its own** under `composition/`, fed by the host bindings it needs, and its routes get their deps explicitly (`composition/school-calendar.ts`, `composition/assistant.ts`, `composition/notifications.ts`); a host binding in the main container reaches it lazily (`() => assistant.X`), and its `onEvent` handlers reach the outbox relay through `eventHandlers()` in `container.ts`, never through `di` alone. **Why**: a module whose own keys still push the root past the limit cannot be added there at all; splitting the chain into variables does not lower the instantiation count.
7. **Transactions are opened by `uow.run` in use cases, services and route handlers; repositories read the ambient executor.** No port, store or service takes a transaction parameter; `src/__TESTS__/layering.test.ts` enforces it. **Why**: a handle threaded by hand is forgotten at one call site, and that write silently commits outside its unit.

## Domain events

Declaration, payload and actor contract: `packages/events/CLAUDE.md`. A write and its `emitEvent(outbox, ...)` share one `uow.run(async () => ...)`; stores and the outbox both read `resolveExecutor()`, so both land in the run's transaction. Aggregates `addEvent()` and the run flushes them into the outbox before commit; repositories call `EventCollector.collectFrom(aggregate)` once their write succeeded.

- A nested `uow.run()` joins the open transaction (no savepoint); a failed `Result` at any depth rolls the whole unit back and the outermost `run()` resolves to it; a throw rolls back and propagates. Return the failure, never throw a sentinel. Proven against Postgres by `check:uow-rollback`.
- A run that collected events without a flush handler rolls back with `EventsWithoutOutbox`.
- BetterAuth's adapter receives `db` through `asUnitOfWork`: each transaction it opens is a `runOutermost`, its hooks join it, and their events commit with the library's write.
- Handlers run after commit through the outbox relay (`packages/outbox/CLAUDE.md`); the env knobs (`OUTBOX_*`, `EMAIL_*`) are checked against the kit's settle margin at boot by `env-bounds.ts`. Proven by `check:outbox-lease`.

Full guide and BetterAuth bridge specifics: `docs/EVENTS.md`.

## Hono RPC

The API exports `AppType`; the app consumes it via `hono/client`. Routes **must be chained**: `app.use`/`app.onError` don't accumulate types, and a `registerXxx(app)` helper loses the chain. `package.json` subpath exports: `.` → `AppType` + runtime; `./app` → the `Hono` app; `./client` → `hcWithType`. Client usage rules: `apps/app/CLAUDE.md`.

## Logging & error handling

No `console.*` in production: logs go through `pino` (JSON in prod, `pino-pretty` in dev), HTTP through `hono-pino` keyed on `requestId`.

One `app.onError(createErrorHandler(instrumentation))`, no per-route `try/catch`. Envelope: `{ error: { code, message, requestId } }`; unknown → `500 INTERNAL_ERROR`, stack only outside prod. Domain and application return `Result<T, E>`; typed codes map to HTTP through `httpStatusFromCode` (`*_NOT_FOUND` → 404).

**An infrastructure error mapped to an `AppError` travels as its `cause`** (`dbOperationFailure(code)(op, err)` for a store), and an adapter that remaps one `AppError` into another carries the `cause` over; a worker logs a failed `Result` with `err: error.cause`. The client body is built from `code`, `message` and `metadata` only. Both instrumentation adapters turn a captured `AppError` value into its exception (`asException`), so the log and the telemetry see a chain of errors, never a plain object whose cause they would print raw; the logger's `err` serializer prints that chain with the database fields (SQLSTATE code, table, constraint) and strips the values bound to the query with the same helper as the telemetry scrubber. **Why**: a failure logged as "database operation failed: x" without its reason cannot be diagnosed, and the bound values carry personal data.

## Observability (`IInstrumentation`)

One port (`@packages/ddd-kit`): `startSpan`, `capture`, `addBreadcrumb`, `setSpanAttributes`, `flush`. `SentryInstrumentation` when `SENTRY_DSN` is set, else `LoggingInstrumentation`; every I/O class receives it by constructor. `import "./shared/services/sentry-init"` is the first import of `index.ts`.

- Outer span `{ name: "ClassName > methodName" }` around the method body; inner span `{ name: <sql>, op: "db.query" }` (or `op: "http.client"`) around the query or call; multi-query methods keep the outer only.
- `const exec = resolveExecutor()` outside the span callback; catch → `capture(err)` → `Result.fail(...)` or rethrow, never swallow.

## Ownership

Every user-owned row carries `user_id`; a repository puts the owner in the `WHERE`, a wrong owner reads as absent (`Option.none()`) and a write on it fails with `*_NOT_FOUND`, never 403. There is no organization scoping.

## Testing

BDD style, runner `bun test`. One test file per service, store, DTO or route file under `__TESTS__/`. Mock at port level with `mockPort<T>()` and `mockUnitOfWork()` (`@packages/test/bun`); `enqueuedEvents(outbox)` reads what a mocked outbox received.

- **Substitute through the seam the code already has** (constructor, `deps` object) before replacing a module. When a module must be replaced, spread the real one (`{ ...realEvents, X: stub }`), never hand-copy its surface.
- **Test files are isolated by the harness** (`--isolate`, `module-isolation.*.test.ts` is the canary pair). A verdict that moves with file order is a harness bug.
- **Logic that lives in SQL is proven against a real database**, never by a mocked transaction: a `check:*` script AND a step in `.github/workflows/ci.yml` in the same change.
- **A port never expresses absence as `T | null`**: `Option<T>`, with `null` only when mapping a driver row or serialising JSON.

## Commands

- **Tests**: `pnpm --filter api test` (`bun test --isolate --parallel`); a bare `bun test` drops file isolation. The tests read `apps/api/.env`, so run `pnpm bootstrap` then `scripts/worktree-db.sh` first.
- **Fakes**: `FAKE_PROVIDERS=1` replaces every external provider (Google OAuth, Classroom, the model, web push; email without a Resend key only logs) with the synthetic dataset; the boot refuses it in production and on any database but the local one. **Why**: the dev server, the demo seed and the end-to-end check run without a key and never reach a real account. `pnpm --filter api db:seed:demo` seeds a parent with two children and their planned alerts.
- **Real-database checks**: `pnpm --filter api check:db` runs them all, or one of `check:{uow-rollback,outbox-lease,wipe-rollback,token-sealing,child-sign-in,alert-context,upcoming-alerts,calendar-feed,data-export,email-retention,ai-call-journal,extraction-retention,event-retention,end-to-end,weekly-digest,notifications-db,request-driven}`. Each refuses any database but this worktree's local one (`requireLocalDatabase` from `@packages/test/db-check`: localhost, port 54329, `classroom_parents[_<slug>]`) and is wired in `.github/workflows/ci.yml`. Re-run the matching one after touching the code it covers.
