import { type AuditedPage, audit, COLOR_SCHEMES, tabTo } from "@packages/test/a11y";
import { expect, test } from "@playwright/test";

interface SitePage extends AuditedPage {
  readonly lang?: "en";
}

const PAGES: readonly SitePage[] = [
  { name: "landing", path: "/" },
  { name: "English landing", path: "/en", lang: "en" },
  { name: "English privacy policy", path: "/en/legal/privacy-policy", lang: "en" },
  { name: "English terms", path: "/en/legal/terms", lang: "en" },
  { name: "school administrator guide", path: "/ecoles" },
  { name: "legal notice", path: "/legal/notice" },
  { name: "data rights", path: "/legal/data-rights" },
  { name: "privacy policy", path: "/legal/privacy-policy" },
  { name: "terms", path: "/legal/terms" },
  { name: "sub-processors", path: "/legal/sub-processors" },
  { name: "accessibility statement", path: "/legal/accessibility" },
  { name: "cookies policy", path: "/legal/cookies" },
  { name: "not found", path: "/no-such-page" },
];

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`site pages (${colorScheme})`, () => {
    test.use({ colorScheme, reducedMotion: "reduce" });
    test.beforeEach(({ page }) =>
      page.addInitScript((theme) => window.localStorage.setItem("theme", theme), colorScheme),
    );

    for (const target of PAGES) {
      test(target.name, async ({ page }) => {
        await audit(page, target, target.lang ?? "fr");
        await expect(page.locator("html")).toHaveClass(
          colorScheme === "dark" ? /\bdark\b/ : /^(?!.*\bdark\b)/,
        );
      });
    }
  });
}

test("reaches the sign in call to action with the keyboard, pointing at the app", async ({
  page,
}) => {
  await page.goto("/");

  const cta = page.getByRole("link", { name: "Continuer avec Google" }).first();
  await tabTo(page, cta);
  await expect(cta).toBeFocused();
  await expect(cta).toHaveAttribute("href", /\/login\?start=google$/);
});

test("switches the theme from the keyboard through the shared menu and keeps the choice", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");

  const toggle = page.getByRole("button", { name: "Thème : Clair" });
  await tabTo(page, toggle);
  await page.keyboard.press("Enter");
  await page.getByRole("menuitemradio", { name: "Sombre" }).press("Enter");

  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(page.getByRole("button", { name: "Thème : Sombre" })).toBeFocused();
  expect(await page.evaluate(() => window.localStorage.getItem("theme"))).toBe("dark");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("prints the client id school administrators search for", async ({ page }) => {
    await page.goto("/ecoles");

    await expect(page.getByText(/\.apps\.googleusercontent\.com$/)).toBeVisible();
  });

  test("names the app and says how it uses Google data, as Google's brand check reads it", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("KeepUpKids");
    const googleData = page.getByRole("region", { name: /données Google/ });
    await expect(googleData).toContainText("lecture seule");
    await expect(
      googleData.getByRole("link", { name: /politique de confidentialité/ }),
    ).toHaveAttribute("href", "/legal/privacy-policy");
  });

  test("serves the privacy policy text on the site's own domain", async ({ page }) => {
    await page.goto("/legal/privacy-policy");

    await expect(
      page.getByRole("heading", { name: "Données reçues des API Google" }),
    ).toBeVisible();
    await expect(page.getByText(/Limited Use requirements/)).toBeVisible();
  });

  test("states the purpose in English on the first screen and links the English policy", async ({
    page,
  }) => {
    await page.goto("/en");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("KeepUpKids");
    await expect(page.locator("main")).toContainText(
      "KeepUpKids helps parents keep track of their children's school deadlines by reading their children's Google Classroom in read-only mode",
    );
    await expect(
      page.getByRole("link", { name: "Read our privacy policy" }).first(),
    ).toHaveAttribute("href", "/en/legal/privacy-policy");
    await expect(page.locator("main")).toContainText("never generates images");
  });

  test("links the English policy from the French homepage, in the footer and the Google data section", async ({
    page,
  }) => {
    await page.goto("/");

    for (const scope of [
      page.locator("footer"),
      page.getByRole("region", { name: /données Google/ }),
    ]) {
      const link = scope.getByRole("link", { name: "Privacy policy (English)" });
      await expect(link).toHaveAttribute("href", "/en/legal/privacy-policy");
      await expect(link).toHaveAttribute("hreflang", "en");
      await expect(link).toHaveAttribute("lang", "en");
    }
  });

  test("labels each group of the footer and keeps its headings under the page's", async ({
    page,
  }) => {
    for (const [path, groups] of [
      ["/", ["Produit", "Informations légales"]],
      ["/en", ["Product", "Legal"]],
    ] as const) {
      await page.goto(path);
      const footer = page.getByRole("contentinfo");

      for (const name of groups) {
        await expect(footer.getByRole("navigation", { name })).toBeVisible();
        await expect(footer.getByRole("heading", { level: 2, name })).toBeVisible();
      }
      await expect(footer.getByRole("heading", { level: 1 })).toHaveCount(0);
      await expect(footer.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
      await expect(footer).toContainText("EI Axel Hamilcaro");
    }
  });

  test("marks the French-only pages the English footer links to", async ({ page }) => {
    await page.goto("/en");
    const legal = page.getByRole("contentinfo").getByRole("navigation", { name: "Legal" });

    await expect(legal.getByRole("link", { name: "Privacy policy" })).toHaveAttribute(
      "href",
      "/en/legal/privacy-policy",
    );
    await expect(legal.getByRole("link", { name: "Legal notice" })).toHaveAttribute(
      "hreflang",
      "fr",
    );
    await expect(page.locator("footer a[lang=fr]")).toHaveAttribute("href", "/");
  });

  test("serves the English policy with its Google user data section", async ({ page }) => {
    await page.goto("/en/legal/privacy-policy");

    await expect(
      page.getByRole("heading", { name: "Google user data", exact: true }),
    ).toBeVisible();
    await expect(page.getByText(/including the Limited Use requirements/)).toBeVisible();
    await expect(
      page.getByText("classroom.announcements.readonly", { exact: false }),
    ).toBeVisible();
    await expect(page.locator("main")).toContainText("never generates images");
  });

  for (const [french, english] of [
    ["/", "/en"],
    ["/legal/privacy-policy", "/en/legal/privacy-policy"],
    ["/legal/terms", "/en/legal/terms"],
  ] as const) {
    test(`links ${french} and ${english} to each other`, async ({ page }) => {
      for (const [path, other, otherLang] of [
        [french, english, "en"],
        [english, french, "fr"],
      ] as const) {
        await page.goto(path);

        await expect(page.locator(`link[rel=alternate][hreflang=${otherLang}]`)).toHaveAttribute(
          "href",
          new RegExp(`${other}$`),
        );
        await expect(page.locator(`header a[lang=${otherLang}]`)).toHaveAttribute("href", other);
      }
    });
  }

  test("shows the product sample in its final state", async ({ page }) => {
    await page.goto("/");

    const frame = page.locator("[data-slot=sample-frame]");
    await expect(frame).toBeVisible();
    await expect(frame).toHaveCSS("opacity", "1");
    await expect(page.locator("[data-slot=notification-preview]")).toHaveCSS("opacity", "1");
    await expect(page.locator("[data-slot=sample-stack] > li").first()).toHaveCSS("opacity", "1");
  });

  test("dates the sample relative to the reader, never to the build day", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("[data-slot=sample-stack] [data-slot=date-tab]")).toHaveCount(0);
    await expect(page.locator("[data-slot=sample-stack]")).toContainText("Demain, 8 h 30");
  });
});

test("moves the hero entrance with transform and opacity only", async ({ page }) => {
  await page.goto("/");

  const entrance = await page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .filter((rule) => rule instanceof CSSKeyframesRule && rule.name === "landing-rise")
      .map((rule) => rule.cssText)
      .join(""),
  );

  expect(entrance).toContain("opacity");
  expect(entrance).not.toContain("filter");
});

test("reveals the product sample once its island hydrates", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("[data-slot=landing-visual]")).toHaveAttribute("data-reveal", "shown");
  await expect(page.locator("[data-slot=sample-frame]")).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-slot=sample-stack] [data-slot=date-tab]")).toHaveCount(3);
});
