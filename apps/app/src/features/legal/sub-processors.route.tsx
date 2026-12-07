import { SubProcessorsBody } from "@packages/legal/prose/sub-processors";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalScreen } from "./legal-screen";

export const Route = createFileRoute("/legal/sub-processors")({
  component: SubProcessorsPage,
});

function SubProcessorsPage() {
  const { t } = useTranslation("common");

  return (
    <LegalScreen
      title={t("legal.subProcessors.title")}
      description={t("legal.subProcessors.subtitle")}
      Body={SubProcessorsBody}
    />
  );
}
