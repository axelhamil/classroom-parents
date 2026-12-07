import { enSiteCatalog, frCatalog } from "@packages/i18n";
import {
  EN_LEGAL_PAGE_IDS,
  EN_LEGAL_PAGE_PATHS,
  type EnLegalPageId,
  hasEnglishVersion,
  LEGAL_PAGE_IDS,
  LEGAL_PAGE_PATHS,
  type LegalPageId,
} from "@packages/legal/legal-pages";
import type { LegalProseProps } from "@packages/legal/legal-prose";
import { AccessibilityBody } from "@packages/legal/prose/accessibility";
import { CookiesBody } from "@packages/legal/prose/cookies";
import { DataRightsBody } from "@packages/legal/prose/data-rights";
import { EnPrivacyPolicyBody } from "@packages/legal/prose/en/privacy-policy";
import { EnTermsBody } from "@packages/legal/prose/en/terms";
import { NoticeBody } from "@packages/legal/prose/notice";
import { PrivacyPolicyBody } from "@packages/legal/prose/privacy-policy";
import { SubProcessorsBody } from "@packages/legal/prose/sub-processors";
import { TermsBody } from "@packages/legal/prose/terms";
import type { ComponentType } from "react";

const { legal } = frCatalog.common;
const { legalPages } = frCatalog.site;

export interface LegalPage {
  id: LegalPageId;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  alternate?: string;
  Body: ComponentType<LegalProseProps>;
}

const PAGES = {
  notice: { title: legal.notice.title, subtitle: legal.notice.subtitle, Body: NoticeBody },
  dataRights: {
    title: legal.dataRights.title,
    subtitle: legal.dataRights.subtitle,
    Body: DataRightsBody,
  },
  privacyPolicy: {
    title: legal.policies.privacyTitle,
    subtitle: legal.policies.updated,
    Body: PrivacyPolicyBody,
  },
  terms: { title: legal.policies.termsTitle, subtitle: legal.policies.updated, Body: TermsBody },
  subProcessors: {
    title: legal.subProcessors.title,
    subtitle: legal.subProcessors.subtitle,
    Body: SubProcessorsBody,
  },
  accessibility: {
    title: legal.accessibility.title,
    subtitle: legal.accessibility.subtitle,
    Body: AccessibilityBody,
  },
  cookies: { title: legal.cookies.title, subtitle: legal.cookies.subtitle, Body: CookiesBody },
} satisfies Record<LegalPageId, Pick<LegalPage, "title" | "subtitle" | "Body">>;

export const LEGAL_PAGES: readonly LegalPage[] = LEGAL_PAGE_IDS.map((id) => ({
  id,
  slug: LEGAL_PAGE_PATHS[id].replace(/^\/legal\//, ""),
  description: legalPages[id],
  alternate: hasEnglishVersion(id) ? EN_LEGAL_PAGE_PATHS[id] : undefined,
  ...PAGES[id],
}));

const EN_PAGES = {
  privacyPolicy: EnPrivacyPolicyBody,
  terms: EnTermsBody,
} satisfies Record<EnLegalPageId, ComponentType<LegalProseProps>>;

const enLegal = enSiteCatalog.legal;

export const EN_LEGAL_PAGES: readonly LegalPage[] = EN_LEGAL_PAGE_IDS.map((id) => ({
  id,
  slug: EN_LEGAL_PAGE_PATHS[id].replace(/^\/en\/legal\//, ""),
  title: enLegal[id].title,
  subtitle: enLegal.updated,
  description: enLegal[id].description,
  alternate: LEGAL_PAGE_PATHS[id],
  Body: EN_PAGES[id],
}));

/** The English policy, linked from the French pages so a reviewer reaching the root homepage finds it. */
export const ENGLISH_PRIVACY_LINK = {
  href: EN_LEGAL_PAGE_PATHS.privacyPolicy,
  label: frCatalog.site.englishPrivacyLink,
  lang: "en",
};

export const LEGAL_FOOTER_LINKS = {
  fr: LEGAL_PAGE_IDS.flatMap((id) => [
    { href: LEGAL_PAGE_PATHS[id], label: legal.routes[id] },
    ...(id === "privacyPolicy" ? [ENGLISH_PRIVACY_LINK] : []),
  ]),
  en: [
    ...EN_LEGAL_PAGE_IDS.map((id) => ({ href: EN_LEGAL_PAGE_PATHS[id], label: enLegal[id].title })),
    { href: LEGAL_PAGE_PATHS.notice, label: enLegal.noticeLink },
  ],
};
