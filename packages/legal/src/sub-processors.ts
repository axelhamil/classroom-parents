export type SubProcessorId = "google" | "anthropic" | "resend" | "vercel" | "neon" | "cloudflare";

export interface SubProcessor {
  /**
   * Stable catalog key for the vendor's purpose and region. The register itself
   * stays English (it restates what the signed DPA says, and the DPA is not
   * translated), but the two fields a user reads on screen are copy, so they
   * live in the catalog like every other rendered string.
   */
  id: SubProcessorId;
  name: string;
  purpose: string;
  region: string;
  category: "infra" | "email" | "auth" | "ai";
  url: string;
  dpaUrl?: string;
}

/** Every third party that processes personal data for the service, in the order the register shows them. */
export const SUB_PROCESSORS: readonly SubProcessor[] = [
  {
    id: "google",
    name: "Google",
    purpose:
      "Sign-in with Google and read-only Google Classroom API (courses, announcements, coursework)",
    region:
      "US (EU DPF-certified); no EU region offered for Sign-in with Google nor the Classroom API",
    category: "auth",
    url: "https://policies.google.com/privacy",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    purpose:
      "Claude API: reads announcement text (first names, emails, phone numbers and links removed), the documents a parent shares (photo, PDF, text), deadlines typed in plain language, and translations asked by the parent; no training on inputs (Commercial Terms), inputs and outputs deleted within 30 days (up to 2 years if flagged for a Usage Policy violation), no Batch nor Files API",
    region:
      "US (standard contractual clauses); the API offers no EU processing (inference_geo is global or us only)",
    category: "ai",
    url: "https://www.anthropic.com/legal/privacy",
  },
  {
    id: "resend",
    name: "Resend",
    purpose: "Transactional email delivery (alerts when no device receives push)",
    region:
      "Sending region EU (Ireland, eu-west-1); account data, email metadata and logs stored in the US by Resend, EU DPF-certified",
    category: "email",
    url: "https://resend.com",
    dpaUrl: "https://resend.com/legal/dpa",
  },
  {
    id: "vercel",
    name: "Vercel",
    purpose: "Runs the api functions and serves the files of the application and the landing page",
    region:
      "api functions in the EU (Frankfurt); app and landing files from the nearest point of its global network; Vercel Inc. (US), standard contractual clauses",
    category: "infra",
    url: "https://vercel.com/legal/privacy-policy",
    dpaUrl: "https://vercel.com/legal/dpa",
  },
  {
    id: "neon",
    name: "Neon",
    purpose: "PostgreSQL database holding the accounts, children, deadlines and alerts",
    region: "EU (Frankfurt); DPA signed by Databricks, Inc. (US), parent company of Neon, LLC",
    category: "infra",
    url: "https://neon.com/privacy-policy",
    dpaUrl: "https://neon.com/dpa",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    purpose:
      "DNS of the domain and forwarding of the messages sent to the contact address; the scheduler Worker carries no personal data",
    region:
      "Global network, no EU region for DNS nor Email Routing on the plan used; Cloudflare, Inc. (US), EU DPF-certified",
    category: "infra",
    url: "https://www.cloudflare.com/privacypolicy/",
    dpaUrl: "https://www.cloudflare.com/cloudflare-customer-dpa/",
  },
];
