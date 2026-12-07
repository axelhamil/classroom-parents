import type { ErrorInfo } from "react";
import { env } from "../env";

export { ErrorBoundary } from "./error-boundary";

type Sdk = typeof import("./sentry-sdk");

const sdk: Promise<Sdk> | undefined = env.VITE_SENTRY_DSN ? import("./sentry-sdk") : undefined;

function withSdk(use: (loaded: Sdk) => void): void {
  void sdk?.then(use, () => undefined);
}

export function captureError(error: unknown, context?: Record<string, unknown>): void {
  withSdk((loaded) => loaded.captureError(error, context));
}

export function addBreadcrumb(message: string, data?: Record<string, unknown>): void {
  withSdk((loaded) => loaded.addBreadcrumb(message, data));
}

export function setUser(user: { id: string } | null): void {
  withSdk((loaded) => loaded.setUser(user));
}

export function reactErrorHandler() {
  return (error: unknown, errorInfo: ErrorInfo) =>
    withSdk((loaded) => loaded.reactErrorHandler()(error, errorInfo));
}
