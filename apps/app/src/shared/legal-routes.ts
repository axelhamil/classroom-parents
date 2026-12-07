import { LEGAL_PAGE_IDS, LEGAL_PAGE_PATHS, type LegalPageId } from "@packages/legal/legal-pages";
import {
  AccessibilityIcon,
  CookiesIcon,
  DocumentIcon,
  type Icon,
  LegalNoticeIcon,
  PrivacyIcon,
  SubProcessorsIcon,
  TermsIcon,
} from "@packages/ui/components/ui/icons";

export interface LegalRoute {
  to: (typeof LEGAL_PAGE_PATHS)[LegalPageId];
  labelKey: `legal.routes.${LegalPageId}`;
  icon: Icon;
}

const LEGAL_ICONS = {
  notice: LegalNoticeIcon,
  dataRights: PrivacyIcon,
  privacyPolicy: DocumentIcon,
  terms: TermsIcon,
  subProcessors: SubProcessorsIcon,
  accessibility: AccessibilityIcon,
  cookies: CookiesIcon,
} as const satisfies Record<LegalPageId, Icon>;

export const LEGAL_ROUTES: readonly LegalRoute[] = LEGAL_PAGE_IDS.map((id) => ({
  to: LEGAL_PAGE_PATHS[id],
  labelKey: `legal.routes.${id}`,
  icon: LEGAL_ICONS[id],
}));
