import { LEGAL_PAGE_PATHS } from "@packages/legal/legal-pages";
import type { LegalPageLinkProps, LegalProseProps } from "@packages/legal/legal-prose";
import { AppBar } from "@packages/ui/components/ui/app-bar";
import { BrandLink, BrandMark } from "@packages/ui/components/ui/brand-link";
import { Button } from "@packages/ui/components/ui/button";
import { BackIcon } from "@packages/ui/components/ui/icons";
import { TextLink } from "@packages/ui/components/ui/text-link";
import { ReadingText } from "@packages/ui/components/ui/typography";
import { Link } from "@tanstack/react-router";
import type { ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { LegalFooter } from "../../shared/components/legal-footer";
import { env } from "../../shared/env";
import { Screen } from "../../shared/layout/screen";

function LegalPageLink({ page, children }: LegalPageLinkProps) {
  return (
    <TextLink asChild>
      <Link to={LEGAL_PAGE_PATHS[page]}>{children}</Link>
    </TextLink>
  );
}

export interface LegalScreenProps {
  title: string;
  description: string;
  Body: ComponentType<LegalProseProps>;
}

export function LegalScreen({ title, description, Body }: LegalScreenProps) {
  const { t } = useTranslation("common");

  return (
    <div className="flex min-h-dvh flex-col">
      <AppBar className="justify-between">
        <BrandLink asChild>
          <Link to="/">
            <BrandMark />
            {t("brand")}
          </Link>
        </BrandLink>
        <Button asChild variant="ghost">
          <Link to="/">
            <BackIcon />
            <span className="sr-only sm:not-sr-only">{t("legal.backToApp")}</span>
          </Link>
        </Button>
      </AppBar>
      <Screen title={title} description={description} width="full">
        <ReadingText>
          <Body contactEmail={env.VITE_CONTACT_EMAIL} PageLink={LegalPageLink} />
        </ReadingText>
      </Screen>
      <LegalFooter />
    </div>
  );
}
