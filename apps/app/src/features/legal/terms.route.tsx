import { TermsBody } from "@packages/legal/prose/terms";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalScreen } from "./legal-screen";

export const Route = createFileRoute("/legal/terms")({
  component: TermsPage,
});

function TermsPage() {
  const { t } = useTranslation("common");

  return (
    <LegalScreen
      title={t("legal.policies.termsTitle")}
      description={t("legal.policies.updated")}
      Body={TermsBody}
    />
  );
}
