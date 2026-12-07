import { TextLink } from "@packages/ui/components/ui/text-link";

export interface ContactLinkProps {
  email: string;
}

export function ContactLink({ email }: ContactLinkProps) {
  return <TextLink href={`mailto:${email}`}>{email}</TextLink>;
}
