import {
  enSiteCatalog,
  frCatalog,
  type SiteChromeCopy,
  type SiteLandingCopy,
  wallTimeLabel,
} from "@packages/i18n";

export type SiteLocale = "fr" | "en";

export interface SiteCopy {
  landing: SiteLandingCopy;
  chrome: SiteChromeCopy;
  intlLocale: string;
  ogLocale: string;
  home: string;
  timeLabel: (wallTime: string) => string;
}

const { common, events, site } = frCatalog;

export const SITE_COPY = {
  fr: {
    landing: site,
    chrome: {
      languageSwitch: site.languageSwitch,
      theme: common.theme,
      footerLabel: common.legalFooter.ariaLabel,
      sampleDay: { tomorrow: common.deadline.tomorrow, dateWithTime: common.deadline.dateWithTime },
      sampleCategories: {
        assessment: events.categories.assessment,
        swimming: events.categories.swimming,
        documentDue: events.categories.document_due,
      },
      inDays: events.countdown.inDays_other,
    },
    intlLocale: "fr-FR",
    ogLocale: "fr_FR",
    home: "/",
    timeLabel: wallTimeLabel,
  },
  en: {
    landing: enSiteCatalog,
    chrome: enSiteCatalog.chrome,
    intlLocale: "en-GB",
    ogLocale: "en_GB",
    home: "/en",
    timeLabel: (wallTime) => wallTime.replace(/^0/, ""),
  },
} as const satisfies Record<SiteLocale, SiteCopy>;
