import { TypographyH2, TypographyP } from "@packages/ui/components/ui/typography";
import type { LegalProseProps } from "../../legal-prose";
import { ContactLink } from "../contact-link";

export function EnTermsBody({ contactEmail, PageLink }: LegalProseProps) {
  return (
    <>
      <section className="flex flex-col gap-3">
        <TypographyH2>The service</TypographyH2>
        <TypographyP>
          KeepUpKids gathers your children's school deadlines from their Google Classroom account
          and reminds you before each one. It is free and reads Classroom in read-only mode only.
          These terms are the English version of the{" "}
          <PageLink page="terms">French terms of service</PageLink>; both say the same.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Your account</TypographyH2>
        <TypographyP>
          You sign in with your Google account. You only link the accounts of children whose parent
          or legal guardian you are.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Reliability of deadlines</TypographyH2>
        <TypographyP>
          The dates in announcements are extracted automatically and can be wrong: a doubtful
          deadline is marked "to check". Classroom and the teachers remain the reference. A reminder
          can also arrive late or not at all (phone switched off, notifications blocked, a provider
          outage): the app helps you, it does not replace your own attention.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Availability and liability</TypographyH2>
        <TypographyP>
          We do our best to keep the service running, with no availability guarantee. We cannot be
          held liable for a missed deadline.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Ending use</TypographyH2>
        <TypographyP>
          You can remove a child or delete your account at any time from the app. We may suspend an
          account used abusively.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Governing law and contact</TypographyH2>
        <TypographyP>
          These terms are governed by French law. For any question:{" "}
          <ContactLink email={contactEmail} />.
        </TypographyP>
      </section>
    </>
  );
}
