import type { SiteLandingCopy } from "@packages/i18n";
import { ReadOnlyIcon } from "@packages/ui/components/ui/icons";
import {
  LandingAction,
  LandingHeadline,
  LandingHeroCopy,
  LandingLead,
  LandingReassurance,
} from "@packages/ui/components/ui/landing";
import { TextLink } from "@packages/ui/components/ui/text-link";
import { GoogleCta } from "./google-cta";

export interface HeroCopyProps {
  copy: SiteLandingCopy;
  signInUrl: string;
  privacyUrl: string;
}

export function HeroCopy({ copy, signInUrl, privacyUrl }: HeroCopyProps) {
  return (
    <LandingHeroCopy>
      <LandingHeadline>{copy.headline}</LandingHeadline>
      <LandingLead>{copy.lead}</LandingLead>
      <LandingAction>
        <GoogleCta href={signInUrl} label={copy.cta} />
        <LandingReassurance>
          <ReadOnlyIcon aria-hidden />
          {copy.readOnly}
        </LandingReassurance>
        <LandingReassurance>
          <TextLink href={privacyUrl}>{copy.googleData.privacyLink}</TextLink>
        </LandingReassurance>
      </LandingAction>
    </LandingHeroCopy>
  );
}
