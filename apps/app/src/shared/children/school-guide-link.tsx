import { ExternalLinkIcon } from "@packages/ui/components/ui/icons";
import { TextLink } from "@packages/ui/components/ui/text-link";
import { useTranslation } from "react-i18next";
import { env } from "../env";

const SCHOOL_ADMIN_GUIDE_PATH = "/ecoles";

export function schoolAdminGuideUrl(): string {
  return new URL(SCHOOL_ADMIN_GUIDE_PATH, env.VITE_SITE_URL).href;
}

export function SchoolGuideLink() {
  const { t } = useTranslation("children");

  return (
    <TextLink
      href={schoolAdminGuideUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("school.adminGuideNewTab", { label: t("school.adminGuide") })}
      className="inline-flex items-center gap-1"
    >
      {t("school.adminGuide")}
      <ExternalLinkIcon aria-hidden className="size-icon" />
    </TextLink>
  );
}
