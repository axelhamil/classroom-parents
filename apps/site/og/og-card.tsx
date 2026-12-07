import "@packages/ui/globals.css";
import { frCatalog } from "@packages/i18n";
import { BrandLink, BrandMark } from "@packages/ui/components/ui/brand-link";
import { ReadOnlyIcon } from "@packages/ui/components/ui/icons";
import { LandingHeadline, LandingReassurance } from "@packages/ui/components/ui/landing";
import { createRoot } from "react-dom/client";
import { ProductSample } from "../src/components/product-sample";
import { sampleDeadlines } from "../src/components/sample-deadlines";
import { SITE_COPY, type SiteLocale } from "../src/components/site-copy";

const locale: SiteLocale =
  new URLSearchParams(location.search).get("locale") === "en" ? "en" : "fr";
const copy = SITE_COPY[locale];
const { brand } = frCatalog.common;
const root = document.getElementById("root");

document.documentElement.lang = locale;
document.documentElement.classList.add("overflow-hidden", "[scrollbar-gutter:auto]");

if (root)
  createRoot(root).render(
    <main className="grid h-screen grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-center gap-12 overflow-hidden px-16">
      <div className="flex flex-col items-start gap-8 text-left">
        <BrandLink asChild>
          <span>
            <BrandMark />
            {brand}
          </span>
        </BrandLink>
        <LandingHeadline>{copy.landing.headline}</LandingHeadline>
        <LandingReassurance>
          <ReadOnlyIcon aria-hidden />
          {copy.landing.readOnly}
        </LandingReassurance>
      </div>
      <div className="origin-center scale-90">
        <ProductSample
          brand={brand}
          copy={copy.landing.sample}
          dayCopy={{ locale: copy.intlLocale, ...copy.chrome.sampleDay }}
          deadlines={sampleDeadlines(copy)}
        />
      </div>
    </main>,
  );
