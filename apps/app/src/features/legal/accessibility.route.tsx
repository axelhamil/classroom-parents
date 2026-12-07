import { AccessibilityBody } from "@packages/legal/prose/accessibility";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalScreen } from "./legal-screen";

export const Route = createFileRoute("/legal/accessibility")({
  component: AccessibilityPage,
});

function AccessibilityPage() {
  const { t } = useTranslation("common");

  return (
    <LegalScreen
      title={t("legal.accessibility.title")}
      description={t("legal.accessibility.subtitle")}
      Body={AccessibilityBody}
    />
  );
}
