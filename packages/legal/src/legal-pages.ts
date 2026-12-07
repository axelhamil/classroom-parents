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

/**
 * The legal pages the public site also serves in English, for readers and reviewers who do not
 * read French (Google's brand verification among them). The other pages exist in French only and
 * the English pages link to them.
 */
export const EN_LEGAL_PAGE_IDS = [
  "privacyPolicy",
  "terms",
] as const satisfies readonly LegalPageId[];

export type EnLegalPageId = (typeof EN_LEGAL_PAGE_IDS)[number];

/** The English path of each page that has one, the French path under `/en`. */
export const EN_LEGAL_PAGE_PATHS = {
  privacyPolicy: "/en/legal/privacy-policy",
  terms: "/en/legal/terms",
} as const satisfies Record<EnLegalPageId, `/en/legal/${string}`>;

/** Whether a legal page also exists in English. */
export function hasEnglishVersion(id: LegalPageId): id is EnLegalPageId {
  return id in EN_LEGAL_PAGE_PATHS;
}
