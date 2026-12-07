import { frAppCatalog } from "@packages/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@packages/ui/components/ui/card";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@packages/ui/components/ui/description-list";
import { SectionGrid } from "@packages/ui/components/ui/section-grid";
import { TextLink } from "@packages/ui/components/ui/text-link";
import { TypographyH2, TypographyMuted, TypographyP } from "@packages/ui/components/ui/typography";
import type { LegalProseProps } from "../legal-prose";
import { SUB_PROCESSORS, type SubProcessor } from "../sub-processors";
import { ContactLink } from "./contact-link";

const copy = frAppCatalog.common.legal.subProcessors;

interface SubProcessorCardProps {
  subProcessor: SubProcessor;
}

function SubProcessorCard({ subProcessor }: SubProcessorCardProps) {
  const { id, name, url, dpaUrl } = subProcessor;

  return (
    <Card>
      <CardHeader>
        <CardTitle asChild>
          <h3>
            <TextLink href={url} target="_blank" rel="noopener noreferrer">
              {name}
            </TextLink>
          </h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <TypographyP>{copy[id].purpose}</TypographyP>
        <DescriptionList className="mt-auto">
          <DescriptionItem>
            <DescriptionTerm>{copy.table.region}</DescriptionTerm>
            <DescriptionDetails>{copy[id].region}</DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>{copy.table.dpa}</DescriptionTerm>
            <DescriptionDetails>
              {dpaUrl ? (
                <TextLink href={dpaUrl} target="_blank" rel="noopener noreferrer">
                  {copy.dpaLink}
                </TextLink>
              ) : (
                copy.noDpa
              )}
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}

export function SubProcessorsBody({ contactEmail }: LegalProseProps) {
  return (
    <>
      <section className="flex flex-col gap-3">
        <TypographyH2>Qu'est-ce qu'un sous-traitant ?</TypographyH2>
        <TypographyP>
          Un prestataire qui traite des données personnelles pour notre compte, au sens de l'article
          28 du RGPD. Chacun ne reçoit que ce qui est nécessaire à sa mission et s'engage par
          contrat à protéger ces données.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Sous-traitants actuels</TypographyH2>
        <TypographyMuted>{copy.tableCaption}</TypographyMuted>
        <SectionGrid className="auto-rows-fr items-stretch">
          {SUB_PROCESSORS.map((subProcessor) => (
            <SubProcessorCard key={subProcessor.id} subProcessor={subProcessor} />
          ))}
        </SectionGrid>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Changements</TypographyH2>
        <TypographyP>
          Nous vous prévenons par e-mail au moins 30 jours avant d'ajouter ou de remplacer un
          sous-traitant. Pour toute question : <ContactLink email={contactEmail} />.
        </TypographyP>
      </section>
    </>
  );
}
