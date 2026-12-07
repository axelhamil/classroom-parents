import { frCatalog, type SiteLandingCopy } from "@packages/i18n";
import { FAQ_QUESTIONS } from "./landing-details";

const { common, site } = frCatalog;

export interface LandingPage {
  url: string;
  lang: string;
  copy: SiteLandingCopy;
}

export function structuredData({ url, lang, copy }: LandingPage) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: common.brand,
        url,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web, Android, iOS",
        inLanguage: lang,
        description: copy.meta.applicationDescription,
        audience: { "@type": "Audience", audienceType: copy.meta.audience },
      },
      {
        "@type": "FAQPage",
        inLanguage: lang,
        mainEntity: FAQ_QUESTIONS.map((question) => ({
          "@type": "Question",
          name: copy.faq[question].question,
          acceptedAnswer: { "@type": "Answer", text: copy.faq[question].answer },
        })),
      },
    ],
  };
}

export function schoolGuideStructuredData(siteUrl: string, path: string) {
  const { schools } = site;
  const url = `${siteUrl}${path}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#guide`,
        headline: schools.title,
        description: schools.meta.description,
        url,
        inLanguage: "fr",
        about: { "@id": `${siteUrl}/#app` },
        audience: { "@type": "Audience", audienceType: schools.meta.audience },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: common.brand, item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: schools.meta.breadcrumb, item: url },
        ],
      },
    ],
  };
}
