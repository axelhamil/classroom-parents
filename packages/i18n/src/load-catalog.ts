import frCatalog from "./catalogs/fr";
import frAppCatalog from "./catalogs/fr/app";
import type { Locale } from "./locales";

/** A catalog shape with every string literal widened, so another language can fill it. */
export type WidenStrings<T> = T extends string ? string : { [K in keyof T]: WidenStrings<T[K]> };

export type Resources = WidenStrings<typeof frCatalog>;

export type AppResources = WidenStrings<typeof frAppCatalog>;

const CATALOGS: Record<Locale, Resources> = { fr: frCatalog };

const APP_CATALOGS: Record<Locale, AppResources> = { fr: frAppCatalog };

export function loadCatalog(locale: Locale): Promise<Resources> {
  return Promise.resolve(CATALOGS[locale]);
}

/**
 * The namespaces the parent app reads, without those only the server (emails),
 * the site or the back office read, so the app's boot chunk does not carry them.
 */
export function loadAppCatalog(locale: Locale): Promise<AppResources> {
  return Promise.resolve(APP_CATALOGS[locale]);
}
