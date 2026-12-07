export { ErrorBoundary } from "./error-boundary";

export function captureError(..._args: unknown[]): void {}

export function addBreadcrumb(..._args: unknown[]): void {}

export function setUser(_user: { id: string } | null): void {}

export function reactErrorHandler() {
  return (
    _error: unknown,
    _errorInfo: { componentStack?: string | null; digest?: string | null },
  ) => {};
}
