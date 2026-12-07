import { frCatalog } from "@packages/i18n";
import { LEGAL_PAGE_IDS, LEGAL_PAGE_PATHS, type LegalPageId } from "@packages/legal/legal-pages";
import type { LegalProseProps } from "@packages/legal/legal-prose";
import { AccessibilityBody } from "@packages/legal/prose/accessibility";
import { CookiesBody } from "@packages/legal/prose/cookies";
import { DataRightsBody } from "@packages/legal/prose/data-rights";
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
  ...PAGES[id],
}));

export const LEGAL_FOOTER_LINKS = LEGAL_PAGE_IDS.map((id) => ({
  href: LEGAL_PAGE_PATHS[id],
  label: legal.routes[id],
}));
