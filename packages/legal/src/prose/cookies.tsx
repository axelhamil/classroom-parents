import { frAppCatalog } from "@packages/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@packages/ui/components/ui/card";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@packages/ui/components/ui/description-list";
import { SectionGrid } from "@packages/ui/components/ui/section-grid";
import {
  TypographyH2,
  TypographyInlineCode,
  TypographyMuted,
  TypographyP,
} from "@packages/ui/components/ui/typography";
import { COOKIE_INVENTORY, type CookieInfo } from "../cookies";
import type { LegalProseProps } from "../legal-prose";

const copy = frAppCatalog.common.legal.cookies;

interface CookieCardProps {
  cookie: CookieInfo;
}

function CookieCard({ cookie }: CookieCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle asChild>
          <h3>
            <TypographyInlineCode>{cookie.name}</TypographyInlineCode>
          </h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <TypographyP>{cookie.purpose}</TypographyP>
        <DescriptionList className="mt-auto">
          <DescriptionItem>
            <DescriptionTerm>{copy.table.provider}</DescriptionTerm>
            <DescriptionDetails>{cookie.provider}</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>{copy.table.retention}</DescriptionTerm>
            <DescriptionDetails>{cookie.retention}</DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}

export function CookiesBody(_props: LegalProseProps) {
  return (
    <>
      <section className="flex flex-col gap-3">
        <TypographyH2>Seulement le nécessaire</TypographyH2>
        <TypographyP>
          L'application ne dépose que les cookies indispensables à votre connexion et à l'affichage.
          Aucun cookie de mesure d'audience ni de publicité : aucun consentement n'est donc demandé.
          Le thème clair ou sombre est retenu dans le stockage de votre navigateur, sans cookie. Le
          site public ne dépose aucun cookie.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Cookies déposés</TypographyH2>
        <TypographyMuted>{copy.tableCaption}</TypographyMuted>
        <SectionGrid className="auto-rows-fr items-stretch">
          {COOKIE_INVENTORY.map((cookie) => (
            <CookieCard key={cookie.name} cookie={cookie} />
          ))}
        </SectionGrid>
      </section>
    </>
  );
}
