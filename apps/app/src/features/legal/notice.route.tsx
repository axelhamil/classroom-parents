import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@packages/ui/components/ui/description-list";
import { TextLink } from "@packages/ui/components/ui/text-link";
import { TypographyH2, TypographyP } from "@packages/ui/components/ui/typography";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ContactLink } from "./components/contact-link";
import { LegalScreen } from "./legal-screen";
import { HOST, PUBLISHER } from "./publisher";

export const Route = createFileRoute("/legal/notice")({
  component: NoticePage,
});

const PUBLISHER_FIELDS = [
  ["Identité", PUBLISHER.legalName],
  ["Statut juridique", PUBLISHER.status],
  ["SIREN", PUBLISHER.siren],
  ["SIRET (siège)", PUBLISHER.siret],
  ["Inscription au RCS", PUBLISHER.rcs],
  ["Siège social", PUBLISHER.address],
] as const;

function NoticePage() {
  const { t } = useTranslation("common");
  return (
    <LegalScreen title={t("legal.notice.title")} description={t("legal.notice.subtitle")}>
      <section className="flex flex-col gap-3">
        <TypographyH2>Éditeur</TypographyH2>
        <DescriptionList>
          {PUBLISHER_FIELDS.map(([term, value]) => (
            <DescriptionItem key={term}>
              <DescriptionTerm>{term}</DescriptionTerm>
              <DescriptionDetails>{value}</DescriptionDetails>
            </DescriptionItem>
          ))}
          <DescriptionItem>
            <DescriptionTerm>Contact</DescriptionTerm>
            <DescriptionDetails>
              <ContactLink />
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Directeur de la publication</TypographyH2>
        <TypographyP>
          {PUBLISHER.publicationDirector}, au titre de l'article 6-III de la loi n° 2004-575 du 21
          juin 2004 pour la confiance dans l'économie numérique.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Hébergement</TypographyH2>
        <TypographyP>
          L'application, son API et le site sont hébergés par {HOST.name}, {HOST.address}, téléphone{" "}
          {HOST.phone},{" "}
          <TextLink href={HOST.url} target="_blank" rel="noopener noreferrer">
            vercel.com
          </TextLink>
          . Les fonctions de l'API tournent à Francfort, et la base de données est hébergée par
          Neon, à Francfort également.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Données personnelles</TypographyH2>
        <TypographyP>
          {PUBLISHER.legalName} est responsable du traitement des données de l'application. Ce qui
          est traité, pourquoi, combien de temps et par quels prestataires est décrit dans la{" "}
          <TextLink asChild>
            <Link to="/legal/privacy-policy">politique de confidentialité</Link>
          </TextLink>
          .
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Propriété intellectuelle</TypographyH2>
        <TypographyP>
          Le code source de l'application est publié sous licence MIT. Le nom KeepUpKids et son logo
          appartiennent à l'éditeur.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Droit applicable</TypographyH2>
        <TypographyP>Ces mentions relèvent du droit français.</TypographyP>
      </section>
    </LegalScreen>
  );
}
