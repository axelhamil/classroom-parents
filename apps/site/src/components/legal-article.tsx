import { LEGAL_PAGE_PATHS } from "@packages/legal/legal-pages";
import type { LegalPageLinkProps, LegalProseProps } from "@packages/legal/legal-prose";
import { PageHeader } from "@packages/ui/components/ui/page-header";
import { TextLink } from "@packages/ui/components/ui/text-link";
import { ReadingText } from "@packages/ui/components/ui/typography";
import type { ComponentType } from "react";

function LegalPageLink({ page, children }: LegalPageLinkProps) {
  return <TextLink href={LEGAL_PAGE_PATHS[page]}>{children}</TextLink>;
}

export interface LegalArticleProps {
  title: string;
  subtitle: string;
  contactEmail: string;
  Body: ComponentType<LegalProseProps>;
}

export function LegalArticle({ title, subtitle, contactEmail, Body }: LegalArticleProps) {
  return (
    <>
      <PageHeader title={title} description={subtitle} />
      <ReadingText>
        <Body contactEmail={contactEmail} PageLink={LegalPageLink} />
      </ReadingText>
    </>
  );
}
