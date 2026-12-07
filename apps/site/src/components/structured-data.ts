import { frCatalog, type SiteLandingCopy } from "@packages/i18n";
import { PUBLISHER } from "@packages/legal/publisher";
import { FAQ_QUESTIONS } from "./landing-details";

const { common, site } = frCatalog;

const organizationId = (siteUrl: string) => `${siteUrl}/#organization`;
const websiteId = (siteUrl: string) => `${siteUrl}/#website`;

/** A JSON-LD graph as the body of its `<script>`, with `<` escaped so no value can close the tag. */
export function jsonLdScript(graph: object): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll(
    "<",
    "\\u003c",
  );
}

/** The publisher and the site, declared on every indexed page; the other graphs point at them by `@id`. */
export function siteEntities(siteUrl: string, contactEmail: string) {
  return [
    {
      "@type": "Organization",
      "@id": organizationId(siteUrl),
      name: common.brand,
      legalName: PUBLISHER.legalName,
      url: `${siteUrl}/`,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/icons/icon-512.png`,
        width: 512,
        height: 512,
      },
      email: contactEmail,
      identifier: {
        "@type": "PropertyValue",
        propertyID: "SIREN",
        value: PUBLISHER.siren.replaceAll(" ", ""),
      },
      founder: { "@type": "Person", name: PUBLISHER.publicationDirector },
    },
    {
      "@type": "WebSite",
      "@id": websiteId(siteUrl),
      name: common.brand,
      url: `${siteUrl}/`,
      inLanguage: ["fr", "en"],
      publisher: { "@id": organizationId(siteUrl) },
    },
  ];
}

export interface LandingPage {
  siteUrl: string;
  url: string;
  lang: string;
  copy: SiteLandingCopy;
}

export function structuredData({ siteUrl, url, lang, copy }: LandingPage) {
  return [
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
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      publisher: { "@id": organizationId(siteUrl) },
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
  ];
}

export function schoolGuideStructuredData(siteUrl: string, path: string) {
  const { schools } = site;
  const url = `${siteUrl}${path}`;

  return [
    {
      "@type": "TechArticle",
      "@id": `${url}#guide`,
      headline: schools.title,
      description: schools.meta.description,
      url,
      inLanguage: "fr",
      about: { "@id": `${siteUrl}/#app` },
      audience: { "@type": "Audience", audienceType: schools.meta.audience },
      publisher: { "@id": organizationId(siteUrl) },
    },
    breadcrumbs(`${siteUrl}/`, { name: schools.meta.breadcrumb, url }),
  ];
}

export interface LegalWebPage {
  siteUrl: string;
  home: string;
  url: string;
  lang: string;
  title: string;
  description: string;
  updated: string;
}

export function legalPageStructuredData(page: LegalWebPage) {
  const { siteUrl, home, url, lang, title, description, updated } = page;

  return [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: lang,
      dateModified: updated,
      isPartOf: { "@id": websiteId(siteUrl) },
      publisher: { "@id": organizationId(siteUrl) },
    },
    breadcrumbs(home, { name: title, url }),
  ];
}

function breadcrumbs(home: string, page: { name: string; url: string }) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${page.url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: common.brand, item: home },
      { "@type": "ListItem", position: 2, name: page.name, item: page.url },
    ],
  };
}
