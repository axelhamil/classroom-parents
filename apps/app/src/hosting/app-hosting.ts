import type { StaticHostingConfig } from "@packages/web-kit/hosting/static-hosting";

type BuildEnv = Record<string, string | undefined>;

const NOT_ASSETS = "/((?!assets/).*)";
const IMMUTABLE = "public, max-age=31536000, immutable";

// Served under a fixed name, so a change reaches a visitor within a day, without a round
// trip on every visit. The manifest is among them: the worker update rides on
// sw.js and sw-precache.js, which stay revalidated, never on the manifest.
const STABLE_FILES = "icons/|screenshots/|fonts/|favicon\\.svg|manifest\\.webmanifest|robots\\.txt";
const STABLE = `/((?:${STABLE_FILES}).*)`;
const DAY_THEN_REVALIDATE = "public, max-age=86400, stale-while-revalidate=604800";

// HTML, the service worker and theme-init.js: revalidated on every visit, so a deploy
// is seen at once. Disjoint from the other rules, whose order then never matters.
const REVALIDATED = `/((?!assets/|${STABLE_FILES}).*)`;

function originOf(env: BuildEnv, name: string): string | undefined {
  const value = env[name]?.trim();
  if (!value) return undefined;

  return new URL(value).origin;
}

export function contentSecurityPolicy(env: BuildEnv): string {
  const api = originOf(env, "VITE_API_URL");
  if (!api) {
    throw new Error(
      "VITE_API_URL is required: the Content-Security-Policy allows the app to reach the api origin only",
    );
  }

  const sentry = originOf(env, "VITE_SENTRY_DSN");
  const connect = ["'self'", api, sentry].filter(Boolean).join(" ");

  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://lh3.googleusercontent.com",
    "font-src 'self' data:",
    `connect-src ${connect}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

export function appHosting(env: BuildEnv): StaticHostingConfig {
  return {
    rewrites: [{ source: NOT_ASSETS, destination: "/index.html" }],
    headers: [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy(env) },
        ],
      },
      { source: REVALIDATED, headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: STABLE, headers: [{ key: "Cache-Control", value: DAY_THEN_REVALIDATE }] },
      { source: "/assets/(.*)", headers: [{ key: "Cache-Control", value: IMMUTABLE }] },
    ],
  };
}
