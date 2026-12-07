import { NoticeBody } from "@packages/legal/prose/notice";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalScreen } from "./legal-screen";

export const Route = createFileRoute("/legal/notice")({
  component: NoticePage,
});

function NoticePage() {
  const { t } = useTranslation("common");

  return (
    <LegalScreen
      title={t("legal.notice.title")}
      description={t("legal.notice.subtitle")}
      Body={NoticeBody}
    />
  );
}
