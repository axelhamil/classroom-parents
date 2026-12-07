import type frCatalog from "./catalogs/fr";
import type { WidenStrings } from "./load-catalog";

type FrSite = (typeof frCatalog)["site"];

/**
 * The copy of the public landing, the part of the `site` namespace the homepage renders. The
 * French catalog defines its shape; the English public site fills the same shape, so a key added
 * to the French landing is a type error until the English one has it too.
 */
export type SiteLandingCopy = WidenStrings<
  Pick<
    FrSite,
    | "meta"
    | "cta"
    | "headline"
    | "lead"
    | "readOnly"
    | "sample"
    | "proofs"
    | "googleData"
    | "faq"
    | "closing"
  >
>;

/** The site footer's words, in the French footer's shape; `copyright` and `publisher` hold placeholders. */
type SiteFooterCopy = WidenStrings<FrSite["footer"]>;

/**
 * What the site's shell and product sample read beyond the landing copy: the language switch, the
 * theme menu, the footer and the sample's day and category labels. The French site fills it from
 * the `site`, `common` and `events` namespaces, the English site from its own catalog.
 */
export interface SiteChromeCopy {
  languageSwitch: string;
  theme: { label: string; current: string; light: string; dark: string; system: string };
  footer: SiteFooterCopy;
  sampleDay: { tomorrow: string; dateWithTime: string };
  sampleCategories: { assessment: string; swimming: string; documentDue: string };
  inDays: string;
}

/** The headings and footer labels of the English legal pages, whose bodies live in `@packages/legal`. */
export interface EnLegalCopy {
  updated: string;
  /** The English names of the legal pages that exist in French only, linked from the English footer. */
  frenchOnly: {
    notice: string;
    dataRights: string;
    subProcessors: string;
    accessibility: string;
    cookies: string;
  };
  /** Says, under those links, that they open in French. */
  frenchOnlyNote: string;
  privacyPolicy: { title: string; description: string };
  terms: { title: string; description: string };
}

/**
 * The English public site: the landing in the French landing's shape, its shell and its legal
 * headings. The product itself stays French only (`LOCALES`); this is the public site's translation.
 */
export type EnSiteCatalog = SiteLandingCopy & { chrome: SiteChromeCopy; legal: EnLegalCopy };
