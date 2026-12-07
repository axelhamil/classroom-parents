import { CookiesBody } from "@packages/legal/prose/cookies";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalScreen } from "./legal-screen";

export const Route = createFileRoute("/legal/cookies")({
  component: CookiesPage,
});

function CookiesPage() {
  const { t } = useTranslation("common");

  return (
    <LegalScreen
      title={t("legal.cookies.title")}
      description={t("legal.cookies.subtitle")}
      Body={CookiesBody}
    />
  );
}
