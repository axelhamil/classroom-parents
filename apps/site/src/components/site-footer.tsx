import type { SiteChromeCopy } from "@packages/i18n";
import { BrandLink, BrandMark } from "@packages/ui/components/ui/brand-link";
import {
  Footer,
  FooterAddress,
  FooterBottom,
  FooterBrand,
  FooterColumn,
  FooterColumnTitle,
  FooterGrid,
  FooterLinks,
  FooterNote,
  FooterTagline,
} from "@packages/ui/components/ui/footer";
import { RegionIcon } from "@packages/ui/components/ui/icons";
import { NavLink } from "@packages/ui/components/ui/nav-link";
import { pageContainerVariants } from "@packages/ui/components/ui/page-container";
import { TextLink } from "@packages/ui/components/ui/text-link";

export interface FooterLink {
  href: string;
  label: string;
  /** The language of the label, when it differs from the page's. */
  lang?: string;
  /** The language of the page the link opens, when it differs from the page's. */
  hrefLang?: string;
}

export interface SiteFooterProps {
  copy: SiteChromeCopy["footer"];
  brand: string;
  home: string;
  productLinks: FooterLink[];
  legalLinks: FooterLink[];
  legalNote?: string;
  contactEmail: string;
  publisher: string;
  year: number;
  languageSwitch: FooterLink;
}

export function SiteFooter({
  copy,
  brand,
  home,
  productLinks,
  legalLinks,
  legalNote,
  contactEmail,
  publisher,
  year,
  languageSwitch,
}: SiteFooterProps) {
  return (
    <Footer>
      <div className={pageContainerVariants({ width: "landing" })}>
        <FooterGrid>
          <FooterBrand>
            <BrandLink href={home}>
              <BrandMark />
              {brand}
            </BrandLink>
            <FooterTagline>{copy.tagline}</FooterTagline>
          </FooterBrand>

          <FooterLinkColumn id="footer-product" title={copy.productTitle} links={productLinks} />
          <FooterLinkColumn
            id="footer-legal"
            title={copy.legalTitle}
            links={legalLinks}
            note={legalNote}
          />

          <FooterColumn asChild>
            <section aria-labelledby="footer-contact">
              <FooterColumnTitle id="footer-contact">{copy.contactTitle}</FooterColumnTitle>
              <FooterAddress>
                {copy.contactLead}
                <TextLink href={`mailto:${contactEmail}`}>{contactEmail}</TextLink>
              </FooterAddress>
            </section>
          </FooterColumn>
        </FooterGrid>

        <FooterBottom>
          <p>
            {copy.credits
              .replace("{{year}}", String(year))
              .replace("{{brand}}", brand)
              .replace("{{publisher}}", publisher)}
          </p>
          <NavLink
            size="sm"
            href={languageSwitch.href}
            hrefLang={languageSwitch.hrefLang}
            lang={languageSwitch.lang}
          >
            <RegionIcon aria-hidden />
            {languageSwitch.label}
          </NavLink>
        </FooterBottom>
      </div>
    </Footer>
  );
}

interface FooterLinkColumnProps {
  id: string;
  title: string;
  links: FooterLink[];
  note?: string;
}

function FooterLinkColumn({ id, title, links, note }: FooterLinkColumnProps) {
  return (
    <FooterColumn asChild>
      <nav aria-labelledby={id}>
        <FooterColumnTitle id={id}>{title}</FooterColumnTitle>
        <FooterLinks>
          {links.map((link) => (
            <li key={link.href}>
              <NavLink href={link.href} hrefLang={link.hrefLang} lang={link.lang}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </FooterLinks>
        {note && <FooterNote>{note}</FooterNote>}
      </nav>
    </FooterColumn>
  );
}
