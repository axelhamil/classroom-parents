import { describe, expect, it } from "vitest";
import { EN_LEGAL_PAGES, LEGAL_PAGES } from "../components/legal-pages";

const shown = (locale: string, day: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(day));

describe("legal page dates", () => {
  it.each(LEGAL_PAGES)("announces in the sitemap the date the French $id page shows", (page) => {
    expect(page.subtitle).toContain(shown("fr-FR", page.updated));
  });

  it.each(EN_LEGAL_PAGES)(
    "announces in the sitemap the date the English $id page shows",
    (page) => {
      expect(page.subtitle).toContain(shown("en-US", page.updated));
    },
  );
});
