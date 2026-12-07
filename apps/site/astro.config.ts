import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";
import { parseSiteEnv } from "./src/env.schema";
import { sitemapEntry } from "./src/seo";

const env = parseSiteEnv(loadEnv(process.env.NODE_ENV ?? "production", process.cwd(), "PUBLIC_"));

export default defineConfig({
  site: env.PUBLIC_SITE_URL,
  output: "static",
  trailingSlash: "ignore",
  build: { format: "file" },
  integrations: [
    react(),
    sitemap({ serialize: sitemapEntry, namespaces: { news: false, image: false, video: false } }),
  ],
  security: { csp: true },
  markdown: { syntaxHighlight: false },
  server: { port: 4181 },
  vite: {
    plugins: [tailwindcss()],
  },
});
