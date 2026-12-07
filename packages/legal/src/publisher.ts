/** The publisher named by the legal notice and the privacy policy (LCEN 6-III). */
export const PUBLISHER = {
  legalName: "HAMILCARO AXEL",
  status: "Entrepreneur individuel (EI), micro-entreprise",
  siren: "939 291 415",
  siret: "939 291 415 00015",
  rcs: "939 291 415 R.C.S. Paris (immatriculé le 20/01/2025)",
  address: "60 rue François Ier, 75008 Paris, France",
  publicationDirector: "Axel Hamilcaro",
  /** The name the publisher signs with on every page: an individual entrepreneur's name carries the "EI" mention. */
  signature: "EI Axel Hamilcaro",
} as const;

/** The host the legal notice must name (LCEN 6-III). */
export const HOST = {
  name: "Vercel Inc.",
  address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
  phone: "+1 559 288 7060",
  url: "https://vercel.com",
} as const;
