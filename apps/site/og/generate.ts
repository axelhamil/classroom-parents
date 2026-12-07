/**
 * Writes the share card of each language (`public/og/keepupkids-<locale>.png`, 1200x630) from the
 * site's own theme, headline and product sample, so the image never drifts from the brand. Run it
 * after a change to the headline, the sample or the palette: `pnpm --filter site og:generate`.
 */
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import tailwindcss from "@tailwindcss/vite";
import { createServer } from "vite";

const LOCALES = ["fr", "en"] as const;
const SIZE = { width: 1200, height: 630 };

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const server = await createServer({
  configFile: false,
  root: here("."),
  publicDir: here("../public"),
  plugins: [tailwindcss()],
  oxc: { jsx: { runtime: "automatic", importSource: "react" } },
  logLevel: "warn",
});
await server.listen();

const base = server.resolvedUrls?.local[0];
if (!base) throw new Error("og:generate: the preview server has no local URL");

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: SIZE,
  deviceScaleFactor: 1,
  colorScheme: "light",
  reducedMotion: "reduce",
});

for (const locale of LOCALES) {
  await page.goto(`${base}?locale=${locale}`);
  await page.locator("[data-slot=landing-visual][data-reveal=shown]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: here(`../public/og/keepupkids-${locale}.png`) });
}

await browser.close();
await server.close();
console.log(`og:generate: ${LOCALES.length} share cards written to public/og`);
