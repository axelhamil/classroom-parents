import { DataRightsBody } from "@packages/legal/prose/data-rights";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalScreen } from "./legal-screen";

export const Route = createFileRoute("/legal/data-rights")({
  component: DataRightsPage,
});

function DataRightsPage() {
  const { t } = useTranslation("common");

  return (
    <LegalScreen
      title={t("legal.dataRights.title")}
      description={t("legal.dataRights.subtitle")}
      Body={DataRightsBody}
    />
  );
}
