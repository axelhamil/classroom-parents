import { ROUTER_DEFAULTS } from "@packages/web-kit/boot/router-defaults";
import { createRouter } from "@tanstack/react-router";
import { Suspense } from "react";
import { routeTree } from "./routeTree.gen";
import { queryClient } from "./shared/api/query-client";
import { AppErrorFallback } from "./shared/components/app-error-fallback";
import { reportCaughtError } from "./shared/observability/report-caught-error";
import { preloadable } from "./shared/perf/preloadable";

const { Component: NotFoundPage } = preloadable(() =>
  import("./shared/components/not-found-page").then((module) => module.NotFoundPage),
);

export const router = createRouter({
  routeTree,
  context: { queryClient },
  ...ROUTER_DEFAULTS,
  defaultErrorComponent: AppErrorFallback,
  defaultNotFoundComponent: () => (
    <Suspense fallback={null}>
      <NotFoundPage />
    </Suspense>
  ),
  defaultOnCatch: reportCaughtError,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
