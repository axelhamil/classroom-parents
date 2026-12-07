/** The public legal pages, in footer order. */
export const LEGAL_PAGE_IDS = [
  "notice",
  "dataRights",
  "privacyPolicy",
  "terms",
  "subProcessors",
  "accessibility",
  "cookies",
] as const;

export type LegalPageId = (typeof LEGAL_PAGE_IDS)[number];

/**
 * The path of each legal page, the same on both hosts: the app serves it to a
 * signed-in parent, the site serves it as static HTML on the root domain, the
 * copy Google and crawlers read. `satisfies` makes a page without a path, or a
 * path without a page, a type error.
 */
export const LEGAL_PAGE_PATHS = {
  notice: "/legal/notice",
  dataRights: "/legal/data-rights",
  privacyPolicy: "/legal/privacy-policy",
  terms: "/legal/terms",
  subProcessors: "/legal/sub-processors",
  accessibility: "/legal/accessibility",
  cookies: "/legal/cookies",
} as const satisfies Record<LegalPageId, `/legal/${string}`>;
