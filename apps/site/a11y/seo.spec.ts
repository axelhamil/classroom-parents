import { expect, type Page, test } from "@playwright/test";

interface SitemapPage {
  path: string;
  alternates: string[];
}

const pathOf = (url: string) => new URL(url).pathname;

async function sitemapPages(page: Page): Promise<SitemapPage[]> {
  const response = await page.request.get("/sitemap-0.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();

  return [...xml.matchAll(/<url>(.*?)<\/url>/g)].map(([, entry = ""]) => ({
    path: pathOf(entry.match(/<loc>(.*?)<\/loc>/)?.[1] ?? ""),
    alternates: [...entry.matchAll(/hreflang="([^"]+)"/g)].map(([, lang = ""]) => lang).sort(),
  }));
}

async function head(page: Page) {
  return page.evaluate(() => {
    const content = (selector: string) =>
      document.querySelector(selector)?.getAttribute("content") ?? "";

    return {
      title: document.title,
      description: content("meta[name=description]"),
      canonicals: [...document.querySelectorAll("link[rel=canonical]")].map(
        (link) => link.getAttribute("href") ?? "",
      ),
      hreflangs: [...document.querySelectorAll("link[rel=alternate][hreflang]")]
        .map((link) => link.getAttribute("hreflang") ?? "")
        .sort(),
      ogImage: content("meta[property='og:image']"),
      twitterCard: content("meta[name='twitter:card']"),
      jsonLd: [...document.querySelectorAll("script[type='application/ld+json']")].map(
        (script) => script.textContent ?? "",
      ),
    };
  });
}

test("gives every page of the sitemap its own title, description, canonical and share card", async ({
  page,
}) => {
  const pages = await sitemapPages(page);
  expect(pages.length).toBeGreaterThan(10);
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const { path, alternates } of pages) {
    await page.goto(path);
    const meta = await head(page);

    expect(meta.canonicals.map(pathOf), path).toEqual([path]);
    expect(meta.hreflangs, `${path} hreflang matches the sitemap`).toEqual(alternates);
    expect(titles.has(meta.title), `${path} title is unique`).toBe(false);
    expect(descriptions.has(meta.description), `${path} description is unique`).toBe(false);
    expect(meta.description.length, path).toBeGreaterThan(50);
    titles.add(meta.title);
    descriptions.add(meta.description);

    expect(meta.twitterCard).toBe("summary_large_image");
    const image = await page.request.get(pathOf(meta.ogImage));
    expect(image.headers()["content-type"], meta.ogImage).toBe("image/png");

    const graphs = meta.jsonLd.flatMap((body) => JSON.parse(body)["@graph"]);
    expect(
      graphs.map((node) => node["@type"]),
      path,
    ).toContain("Organization");
  }
});

test("keeps the page that is not found out of the index", async ({ page }) => {
  await page.goto("/no-such-page");

  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex");
  await expect(page.locator("link[rel=canonical]")).toHaveCount(0);
});

test("serves robots.txt, the manifest and the favicons the head announces", async ({ page }) => {
  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toMatch(/^Sitemap: .*\/sitemap-index\.xml$/m);

  const manifest = await page.request.get("/site.webmanifest");
  expect((await manifest.json()).icons.length).toBeGreaterThan(0);

  for (const icon of ["/favicon.ico", "/favicon.svg", "/icons/apple-touch-icon.png"]) {
    expect((await page.request.get(icon)).ok(), icon).toBe(true);
  }
});
