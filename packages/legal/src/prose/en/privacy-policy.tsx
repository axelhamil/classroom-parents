import { CLASSROOM_SCOPES } from "@packages/classroom-scopes";
import { TextLink } from "@packages/ui/components/ui/text-link";
import {
  TypographyH2,
  TypographyH3,
  TypographyInlineCode,
  TypographyList,
  TypographyP,
} from "@packages/ui/components/ui/typography";
import type { LegalProseProps } from "../../legal-prose";
import { PUBLISHER } from "../../publisher";
import { SUB_PROCESSORS } from "../../sub-processors";
import { ContactLink } from "../contact-link";

const GOOGLE_USER_DATA_POLICY = "https://developers.google.com/terms/api-services-user-data-policy";

const SCOPE_MEANINGS = {
  "https://www.googleapis.com/auth/classroom.courses.readonly": "the list of the child's courses",
  "https://www.googleapis.com/auth/classroom.announcements.readonly":
    "the announcements posted in those courses",
  "https://www.googleapis.com/auth/classroom.student-submissions.me.readonly":
    "the child's own coursework, its due dates and whether it was turned in",
} as const satisfies Record<(typeof CLASSROOM_SCOPES)[number], string>;

export function EnPrivacyPolicyBody({ contactEmail, PageLink }: LegalProseProps) {
  return (
    <>
      <section className="flex flex-col gap-3">
        <TypographyH2>Who processes your data</TypographyH2>
        <TypographyP>
          The data controller is {PUBLISHER.legalName}, sole proprietorship (entrepreneur
          individuel), SIREN {PUBLISHER.siren}, {PUBLISHER.address}. For any question about your
          data or to exercise your rights, write to <ContactLink email={contactEmail} />. The full
          details are in the <PageLink page="notice">legal notice (in French)</PageLink>. This
          policy is the English version of the{" "}
          <PageLink page="privacyPolicy">French privacy policy</PageLink>; both say the same.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>What KeepUpKids does</TypographyH2>
        <TypographyP>
          KeepUpKids is a free app for parents. You link the Google Classroom account of each of
          your children. The app reads, in read-only mode, their courses, their teachers'
          announcements and their coursework, extracts the deadlines (tests, homework, school trips,
          swimming, forms to hand in) and reminds you before each one.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Google user data</TypographyH2>

        <TypographyH3>What Google user data we access</TypographyH3>
        <TypographyList>
          <li>
            Sign in with Google, for the parent and for each linked child account (scopes{" "}
            <TypographyInlineCode>openid</TypographyInlineCode>,{" "}
            <TypographyInlineCode>email</TypographyInlineCode>,{" "}
            <TypographyInlineCode>profile</TypographyInlineCode>): name, email address, profile
            photo and Google account identifier.
          </li>
          <li>
            Google Classroom, for each linked child account, read only:
            <TypographyList>
              {CLASSROOM_SCOPES.map((scope) => (
                <li key={scope}>
                  <TypographyInlineCode>{scope}</TypographyInlineCode>: {SCOPE_MEANINGS[scope]}.
                </li>
              ))}
            </TypographyList>
          </li>
          <li>
            The access tokens Google issues for these accounts. KeepUpKids never writes, posts or
            changes anything in Classroom and keeps no grade.
          </li>
        </TypographyList>

        <TypographyH3>How we use it</TypographyH3>
        <TypographyP>
          Only to provide the features you see in the app: show your children's deadlines and send
          you a reminder before each one. Your name, email and photo identify your account and your
          children's accounts in the app.
        </TypographyP>

        <TypographyH3>How we use artificial intelligence</TypographyH3>
        <TypographyP>
          AI only reads text and answers with text. It reads the text of announcements to extract
          their dates and, only when you ask, translates or simplifies an announcement, reads a
          document you share or understands a deadline you type in plain language. It never
          generates images, video, audio or any other media. Coursework is read without AI.
        </TypographyP>
        <TypographyList>
          <li>
            The model is Claude, by Anthropic, PBC, acting as our processor. Before an announcement
            is sent to it, your children's first names are replaced by the placeholder [ENFANT], and
            email addresses, phone numbers and links are removed.
          </li>
          <li>
            Anthropic's commercial terms forbid it to train its models on this data. It deletes what
            we send and its answers within 30 days, unless its automated checks flag them as
            breaking its usage policy, in which case it may keep them for up to 2 years.
          </li>
          <li>
            When an announcement has already been read, its result is reused instead of sending it
            to the model again. That result is filed under a hash (SHA-256) of the announcement
            text, its publication date, the time zone and the version of our instructions; it holds
            no data about your family and is linked to no account, so it is not erased with your
            account but 60 days after it was last read.
          </li>
          <li>
            Everything the AI produces is marked as such, on screen and in the data (EU AI Act,
            article 50). Nothing from a document or a sentence is added to your calendar without
            your approval.
          </li>
          <li>
            You can object: in Settings, turn off AI reading of announcements. No announcement is
            sent to the model any more and only Classroom coursework is still read, without AI.
          </li>
        </TypographyList>

        <TypographyH3>How we store it</TypographyH3>
        <TypographyList>
          <li>
            The database is hosted in the European Union (Frankfurt). Google access tokens are
            encrypted in the database (XChaCha20-Poly1305).
          </li>
          <li>
            The text of an announcement is read to extract its dates and never kept in full. We
            keep, for each deadline, its title, a short description, its category and its date; the
            passage of the announcement the date comes from (never more than 300 characters), with
            the sentence before it and the sentence after it (never more than 200 characters each),
            first names, email addresses, phone numbers and links masked; and what the announcement
            asks to pay, sign, hand in or bring.
          </li>
          <li>
            We also keep the list of courses, the identifier and link of each announcement, and, for
            each piece of coursework, its title, its due date and whether it was turned in.
          </li>
        </TypographyList>

        <TypographyH3>How we share it</TypographyH3>
        <TypographyP>
          We never sell Google user data and never share it with anyone except the service providers
          that run the app for us, listed below, each bound by contract to the same rules. We
          transfer it to no one else, except with your explicit consent, for security, or when the
          law requires it.
        </TypographyP>

        <TypographyH3>How we protect it</TypographyH3>
        <TypographyP>
          All traffic is encrypted (HTTPS), tokens are encrypted at rest, and announcement text is
          minimized before any AI reading. Nobody reads your Google user data, except with your
          explicit consent, for security purposes, or when the law requires it.
        </TypographyP>

        <TypographyH3>How long we keep it and how to delete it</TypographyH3>
        <TypographyList>
          <li>
            Announcement text: never kept in full after extraction; the quoted passage and its
            neighbouring sentences follow their deadline and are erased with it.
          </li>
          <li>Account and linked children: as long as your account exists.</li>
          <li>Deadlines: 12 months after their date, then erased with their reminders.</li>
          <li>
            A deadline you delete or the teacher removes: erased 30 days later; a Classroom
            coursework item stays at least 61 days after its date, so a sync does not recreate it.
          </li>
          <li>
            Photos, PDFs and text you share: never stored by us; deleted by Anthropic within 30
            days.
          </li>
          <li>
            Technical log of AI calls: 90 days. AI usage counters: 13 months. Both are erased with
            your account.
          </li>
          <li>Emails we send: 7 days at most.</li>
          <li>
            When you remove a child from the Children screen, we revoke their Google access and
            erase their data at once.
          </li>
          <li>
            When you delete your account in Settings, everything is erased 7 days after the request,
            quoted passages included, a delay during which you can cancel; Google access is revoked.
          </li>
          <li>
            You can also remove the app from{" "}
            <TextLink
              href="https://myaccount.google.com/connections"
              target="_blank"
              rel="noopener noreferrer"
            >
              your Google account connections
            </TextLink>
            , or ask for deletion by writing to <ContactLink email={contactEmail} />.
          </li>
        </TypographyList>

        <TypographyH3>Limited Use</TypographyH3>
        <TypographyP>
          KeepUpKids' use and transfer to any other app of information received from Google APIs
          will adhere to the{" "}
          <TextLink href={GOOGLE_USER_DATA_POLICY} target="_blank" rel="noopener noreferrer">
            Google API Services User Data Policy
          </TextLink>
          , including the Limited Use requirements.
        </TypographyP>
        <TypographyP>
          Google user data is never used for advertising, never sold, never used to assess
          creditworthiness and never used to train artificial intelligence or machine learning
          models, ours or anyone else's.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Other data we process</TypographyH2>
        <TypographyList>
          <li>
            Your reminders: the time chosen for each deadline, the technical push subscription
            address of each of your devices and the browser type; your choice to receive the Sunday
            summary and the weeks it was sent.
          </li>
          <li>
            Your calendar link, if you create one: a hash of its secret (never the link itself), the
            children it includes and the time it was last read.
          </li>
          <li>
            Your preferences: language, time zone, country and whether AI may read announcements.
          </li>
          <li>
            AI usage by your account: for each month and each feature, the number of calls, of
            escalations to a stronger model and their cost, with no content; and a technical log of
            each call (feature, model, cost, outcome and a hash of what was sent, never the content
            itself).
          </li>
          <li>Sign-in sessions (IP address, browser) and the emails we send you.</li>
        </TypographyList>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Children's data</TypographyH2>
        <TypographyP>
          Classroom data belongs to minors. Only a parent or legal guardian creates an account and
          links their child's account, from their own session; the child does not use the app. We do
          no profiling, no advertising, no resale, and we collect only what is needed to show the
          deadlines. For a child under 15, linking their account is for the holder of parental
          authority. AI draws no conclusion about your child: no grade, no difficulty, no profile.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Purposes and legal bases</TypographyH2>
        <TypographyList>
          <li>
            Showing your children's deadlines and reminding you: performance of the service you ask
            for (GDPR article 6.1.b).
          </li>
          <li>
            Reading announcements with AI to extract deadlines: performance of the service, with a
            right to object that you exercise in Settings.
          </li>
          <li>
            Reading a document you share, understanding a deadline you type, translating or
            simplifying an announcement: performance of the service, each time at your request.
          </li>
          <li>
            Securing the service and preventing abuse, including AI usage quotas: legitimate
            interest (GDPR article 6.1.f).
          </li>
        </TypographyList>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Service providers and transfers</TypographyH2>
        <TypographyP>
          These providers process data on our behalf. We use the European region of each provider
          that offers one; the others process data in the United States or on their global network,
          under the EU-US Data Privacy Framework or the European Commission's standard contractual
          clauses. The register is also published in French:{" "}
          <PageLink page="subProcessors">sub-processor register</PageLink>.
        </TypographyP>
        <TypographyList>
          {SUB_PROCESSORS.map((subProcessor) => (
            <li key={subProcessor.id}>
              {subProcessor.name}: {subProcessor.purpose}. Region: {subProcessor.region}.
            </li>
          ))}
        </TypographyList>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Your rights</TypographyH2>
        <TypographyP>
          You have the rights of access, rectification, erasure, restriction, objection and
          portability. Account deletion and objection to AI reading of announcements are in
          Settings; for the other rights, write to <ContactLink email={contactEmail} />. You can
          also complain to the CNIL (cnil.fr). Details are on the page{" "}
          <PageLink page="dataRights">your rights over your data (in French)</PageLink>.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Cookies</TypographyH2>
        <TypographyP>
          The app sets only the cookies needed to sign in, listed on the{" "}
          <PageLink page="cookies">cookies page (in French)</PageLink>.
        </TypographyP>
      </section>

      <section className="flex flex-col gap-3">
        <TypographyH2>Changes</TypographyH2>
        <TypographyP>We email you before any significant change to this policy.</TypographyP>
      </section>
    </>
  );
}
