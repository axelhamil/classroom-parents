import { PrivacyPolicyBody } from "@packages/legal/prose/privacy-policy";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalScreen } from "./legal-screen";

export const Route = createFileRoute("/legal/privacy-policy")({
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const { t } = useTranslation("common");

  return (
    <LegalScreen
      title={t("legal.policies.privacyTitle")}
      description={t("legal.policies.updated")}
      Body={PrivacyPolicyBody}
    />
  );
}
