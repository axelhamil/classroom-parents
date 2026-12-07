# Legal rules

The legal pages, written once and rendered by two hosts: the app (`apps/app/src/features/legal`) at runtime and the site (`apps/site/src/pages/legal/[page].astro`) at build, at the same `/legal/*` paths. Auto-loaded under `packages/legal/`. Builds on `packages/ui` and `packages/i18n`.

## Layout

```
src/
  legal-pages.ts       LEGAL_PAGE_IDS (footer order) and LEGAL_PAGE_PATHS
  legal-prose.ts       LegalProseProps: what a body takes from its host
  publisher.ts         publisher and host identity (LCEN 6-III)
  sub-processors.ts    the sub-processor register (English, it restates the signed DPAs)
  cookies.ts           the cookie inventory
  prose/<page>.tsx     one body per page, French
  prose/en/<page>.tsx  the English body of the pages in EN_LEGAL_PAGE_IDS, served by the site only
```

## Rules

1. **One source for every legal word.** A body is the page's French prose, never copied into a host. **Why**: the app and the site would drift, and Google's brand check reads the site's copy while parents read the app's.
2. **A body takes its host through `LegalProseProps` only**: the contact address from the host's validated env and the `PageLink` to a sibling page (a router link in the app, a plain link on the site). It reads no env, no router and no translation hook. **Why**: the same body renders in a router tree at runtime and in a static build with neither.
3. **The prose stays out of the catalogs**; the table labels and the sub-processor purposes a French body shows are read from `frAppCatalog.common.legal`, the keys the app's settings also show. A second locale means a second set of bodies: the privacy policy and the terms have an English body (`prose/en/`) that the public site serves at `EN_LEGAL_PAGE_PATHS`, and the app never imports. A change to a French body that has an English one changes both in the same commit. **Why**: Google's brand check reads the English policy, and the two must say the same.
4. **A new legal page** is an id and a path in `legal-pages.ts`, a body, a route in the app (`routes.ts` + `a11y/pages.ts`), an entry in the site's `components/legal-pages.ts` and its a11y gate, and its `legal.routes.*` label.
