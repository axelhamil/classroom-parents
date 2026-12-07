import type { ComponentType, ReactNode } from "react";
import type { LegalPageId } from "./legal-pages";

export interface LegalPageLinkProps {
  page: LegalPageId;
  children: ReactNode;
}

/**
 * What a legal page body needs from its host and nothing more: the contact
 * address, read from the host's validated env, and the link to a sibling legal
 * page, a router link in the app and a plain link on the static site.
 */
export interface LegalProseProps {
  contactEmail: string;
  PageLink: ComponentType<LegalPageLinkProps>;
}
