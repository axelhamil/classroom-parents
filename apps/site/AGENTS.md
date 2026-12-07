# Site rules

Astro 7 static build of the public landing, served on the root domain; the app lives on `app.<domain>`. Auto-loaded under `apps/site/`. Cross-cutting rules: `/CLAUDE.md`. Package rules it builds on: `packages/ui`, `packages/i18n`, `packages/web-kit`.

## Layout

```
apps/site/
  astro.config.ts          Static output, React islands, sitemap, CSP meta, Tailwind through Vite
  src/env.schema.ts        PUBLIC_SITE_URL, PUBLIC_APP_URL (bare origins), PUBLIC_GOOGLE_CLIENT_ID, PUBLIC_CONTACT_EMAIL, validated at build
  src/pages/               index.astro (landing), ecoles.astro (guide for school administrators), legal/[page].astro (the legal pages of @packages/legal), en/ (English landing and legal pages), 404.astro, robots.txt.ts
  src/layouts/             The one HTML shell: head (SEO, share card, site JSON-LD), header, footer
  src/seo.ts               Share card size and paths, legal page dates, sitemap hreflang and lastmod
  src/components/          React components rendered at build, two of them hydrated as islands
  public/                  Symlinks to the shared assets in packages/ui and to web-kit's theme-init.js
  a11y/                    Playwright gate on the built site (preview on port 4182): axe, footer, SEO head of every sitemap page
  og/                      Share card generator (`pnpm og:generate`): renders the theme, headline and product sample into public/og/*.png
  vercel.json              Vercel project config: build, clean URLs, security and cache headers
  preview.config.ts        Preview server that serves dist with the vercel.json headers
```

## Rules

1. **Every word ships in the served HTML.** Components render at build; only what needs the browser is an island (`client:visible` for the product sample, `client:only` for the theme toggle, whose store has no server snapshot). **Why**: crawlers and answer engines read the HTML, a client-mounted text does not exist for them.
2. **Copy comes from the `site` namespace of `@packages/i18n`**, read at build and passed as props, through `components/site-copy.ts` (`SITE_COPY[locale]`). An island never imports the catalog as a value. **Why**: the catalog would land in the client bundle for a few strings.
9. **The public site is French with an English mirror of the landing, the privacy policy and the terms** (`/en`, `/en/legal/*`), for readers and reviewers who do not read French (Google's brand check among them). A page with a translation passes `alternate` to the layout, which writes the hreflang pair (`x-default` = French) and the language switch; the two languages render the same components from the same keys. **Why**: a translated page built apart would drift from the French one, and Google reads the English one.
3. **The theme is `@packages/ui/globals.css` imported, never copied**, and styling stays tokens plus layout classes, as in the app. **Why**: the landing and the app must not drift apart.
4. **The site imports packages only**, never `modules/` nor another app (`site-imports-only-packages` in `.dependency-cruiser.cjs`). **Why**: it deploys alone, without the api.
5. **Every URL is built from the validated env or is a path of this site**: canonical, OG, JSON-LD and sitemap from `PUBLIC_SITE_URL`, the sign in call to action from `PUBLIC_APP_URL`; the legal links are the site's own `/legal/*` pages (`LEGAL_PAGE_PATHS`), rendered at build from `@packages/legal`. **Why**: one wrong origin would point search engines and parents at localhost, and Google's brand verification reads the privacy policy on the homepage's domain, in the served HTML.
6. **Structured data and the sitemap mirror visible content.** The FAQPage JSON-LD is generated from the same `FAQ_QUESTIONS` list the page renders; a `lastmod` or `dateModified` is the date the page shows (`LEGAL_PAGE_UPDATED`, held equal to the subtitle by a test), and a page that shows no date gets none. **Why**: markup without matching visible text is a contradictory signal, and Google ignores a `lastmod` it cannot verify.
7. **Pages build as files (`about.html`) and the canonical drops the extension**, so a page has one URL: `/about`, the one Vercel's clean URLs serve and the sitemap lists. **Why**: the default directory format makes Astro announce `/about/` while every link says `/about`, two URLs for one page.
8. **Inline scripts and styles need a CSP hash**: Astro writes them into the CSP `<meta>` at build, so never add an inline `style=` attribute or a script outside Astro's pipeline.

## Checks

`type-check` = `astro check`; `test` = vitest on the date and env rules; `check:a11y` = one `<main>`, one `<h1>`, the page's `lang` and no serious or critical WCAG 2.1 AA violation on `/`, `/ecoles`, every legal page, the English pages and the 404, light and dark, plus the keyboard path to the call to action. New page → add it to `a11y/a11y.spec.ts`.

Biome lints the frontmatter of `.astro` files only; it cannot see template usage, so `noUnusedImports` and `noUnusedVariables` are off for them in `biome.json` and `astro check` covers that ground.

`astro dev` starts in the background when run by an agent (`astro dev stop` to end it). `pnpm preview` is a Vite preview of `dist` that applies `vercel.json`, not `astro preview`, which ignores Vite plugins: what the gate audits carries the production headers.
