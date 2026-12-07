import type { SiteLandingCopy } from "@packages/i18n";
import { IconTile } from "@packages/ui/components/ui/icon-tile";
import {
  AccountIcon,
  AiIcon,
  AlertsOnIcon,
  FamilyIcon,
  NeverIcon,
  ReadClassroomIcon,
  ReadOnlyIcon,
} from "@packages/ui/components/ui/icons";
import {
  LandingAction,
  LandingFaq,
  LandingFaqAnswer,
  LandingFaqItem,
  LandingFaqQuestion,
  LandingList,
  LandingSection,
  LandingSectionTitle,
  LandingSheet,
} from "@packages/ui/components/ui/landing";
import { TextLink } from "@packages/ui/components/ui/text-link";
import { TypographyP } from "@packages/ui/components/ui/typography";
import { GoogleCta } from "./google-cta";
import { SCHOOL_GUIDE_PATH } from "./school-admin-guide";
import type { FooterLink } from "./site-footer";

const PROOFS = [
  { key: "family", icon: FamilyIcon },
  { key: "alerts", icon: AlertsOnIcon },
  { key: "readOnly", icon: ReadOnlyIcon },
] as const;

const GOOGLE_DATA_USES = [
  { key: "signIn", icon: AccountIcon },
  { key: "classroom", icon: ReadClassroomIcon },
  { key: "neverWrite", icon: ReadOnlyIcon },
  { key: "neverSell", icon: NeverIcon },
  { key: "aiReadsOnly", icon: AiIcon },
] as const;

const GOOGLE_USER_DATA_POLICY = "https://developers.google.com/terms/api-services-user-data-policy";

export const FAQ_QUESTIONS = ["blocked", "data", "deletion"] as const;

export interface LandingDetailsProps {
  copy: SiteLandingCopy;
  signInUrl: string;
  privacyUrl: string;
  translatedPrivacy?: FooterLink;
}

export function LandingDetails({
  copy,
  signInUrl,
  privacyUrl,
  translatedPrivacy,
}: LandingDetailsProps) {
  return (
    <LandingSheet>
      <LandingSection aria-labelledby="proofs-title">
        <LandingSectionTitle id="proofs-title">{copy.proofs.title}</LandingSectionTitle>
        <LandingList>
          {PROOFS.map(({ key, icon: Icon }) => (
            <li key={key}>
              <IconTile>
                <Icon aria-hidden />
              </IconTile>
              {copy.proofs[key]}
            </li>
          ))}
        </LandingList>
      </LandingSection>

      <LandingSection aria-labelledby="faq-title">
        <LandingSectionTitle id="faq-title">{copy.faq.title}</LandingSectionTitle>
        <LandingFaq>
          {FAQ_QUESTIONS.map((question) => (
            <LandingFaqItem key={question}>
              <LandingFaqQuestion>{copy.faq[question].question}</LandingFaqQuestion>
              <LandingFaqAnswer>{copy.faq[question].answer}</LandingFaqAnswer>
              {question === "blocked" && (
                <LandingFaqAnswer>
                  <TextLink href={SCHOOL_GUIDE_PATH}>{copy.faq.blocked.link}</TextLink>
                </LandingFaqAnswer>
              )}
              {question === "data" && (
                <LandingFaqAnswer>
                  <TextLink href={privacyUrl}>{copy.faq.data.link}</TextLink>
                </LandingFaqAnswer>
              )}
            </LandingFaqItem>
          ))}
        </LandingFaq>
      </LandingSection>

      <LandingSection span="wide" aria-labelledby="google-data-title">
        <LandingSectionTitle id="google-data-title">{copy.googleData.title}</LandingSectionTitle>
        <LandingList className="lg:grid lg:grid-cols-2">
          {GOOGLE_DATA_USES.map(({ key, icon: Icon }) => (
            <li key={key}>
              <IconTile>
                <Icon aria-hidden />
              </IconTile>
              {copy.googleData[key]}
            </li>
          ))}
        </LandingList>
        <TypographyP className="max-w-measure">{copy.googleData.limitedUse}</TypographyP>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <TextLink href={privacyUrl}>{copy.googleData.privacyLink}</TextLink>
          {translatedPrivacy && (
            <TextLink
              href={translatedPrivacy.href}
              hrefLang={translatedPrivacy.hrefLang}
              lang={translatedPrivacy.lang}
            >
              {translatedPrivacy.label}
            </TextLink>
          )}
          <TextLink href={GOOGLE_USER_DATA_POLICY}>{copy.googleData.policyLink}</TextLink>
        </div>
      </LandingSection>

      <LandingSection span="closing" aria-labelledby="closing-title">
        <LandingSectionTitle id="closing-title">{copy.closing.title}</LandingSectionTitle>
        <LandingAction>
          <GoogleCta href={signInUrl} label={copy.cta} />
        </LandingAction>
      </LandingSection>
    </LandingSheet>
  );
}
