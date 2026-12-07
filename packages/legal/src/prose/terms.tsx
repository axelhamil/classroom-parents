import { TypographyH2, TypographyP } from "@packages/ui/components/ui/typography";
import type { LegalProseProps } from "../legal-prose";
import { ContactLink } from "./contact-link";

export function TermsBody({ contactEmail }: LegalProseProps) {
  return (
    <>
      <section className="flex flex-col gap-3">
        <TypographyH2>Le service</TypographyH2>
        <TypographyP>
          L'application rassemble les échéances scolaires de vos enfants à partir de leur compte
          Google Classroom et vous alerte avant chacune d'elles. Elle est gratuite et ne lit
          Classroom qu'en lecture seule.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Votre compte</TypographyH2>
        <TypographyP>
          Vous vous connectez avec votre compte Google. Vous ne liez que les comptes d'enfants dont
          vous êtes parent ou représentant légal.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Fiabilité des échéances</TypographyH2>
        <TypographyP>
          Les dates des annonces sont extraites automatiquement et peuvent être fausses : une
          échéance douteuse est marquée « à vérifier ». Classroom et les enseignants restent la
          référence. Une alerte peut aussi arriver en retard ou pas du tout (téléphone éteint,
          notifications bloquées, panne d'un prestataire) : l'application vous aide, elle ne
          remplace pas votre vigilance.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Disponibilité et responsabilité</TypographyH2>
        <TypographyP>
          Nous faisons notre possible pour que le service fonctionne, sans garantie de
          disponibilité. Notre responsabilité ne peut être engagée pour une échéance manquée.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Fin d'utilisation</TypographyH2>
        <TypographyP>
          Vous pouvez retirer un enfant ou supprimer votre compte à tout moment depuis
          l'application. Nous pouvons suspendre un compte utilisé de façon abusive.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Droit applicable et contact</TypographyH2>
        <TypographyP>
          Ces conditions relèvent du droit français. Pour toute question :{" "}
          <ContactLink email={contactEmail} />.
        </TypographyP>
      </section>
    </>
  );
}
