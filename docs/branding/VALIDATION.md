# Branding validation — December 15, 2026

## App tests and build

- Workspace type checks: passed (four configured packages).
- Existing API tests: 23 passed.
- Branding tests: 11 passed. Includes text contrast for the default light/dark identity, button contrast for all eight theme/mode combinations, and shared vector asset consistency.
- Expo production web export: passed.
- Diff whitespace checks: passed.
- Existing community browser suite: 8 passed against a local read-only forum fixture service.

## App visual and interaction checks

Eight screens were checked at 1440 × 1000 and 390 × 844, in dark and light modes: sign-in, email verification, dashboard, campaigns, characters, character sheet, dice roller, and profile. All four browser runs passed without runtime errors or horizontal page overflow. Theme persistence, navigation, mocked email verification, and dice rolling passed. The checks use synthetic campaign/character data and intercept HTTP and realtime requests, so no production account or campaign data is modified.

The review also corrected mobile dashboard cards whose flex sizing let later cards overlap the dice shortcut. The mobile test now exercises that shortcut successfully. The exported page title and generated icons were checked. Native binaries and real email/OAuth delivery were not tested.

Screenshots and machine-readable results are under `artifacts/branding/`; run `pnpm test:branding:browser` with the local export server on port 4173 to reproduce the main checks.

## Games portfolio website

Live `games.techcoeur.com` responds with the separate TechCoeur Games portfolio, not the Expo app. The matching repository is `TechCoeur/TechCoeurWebsite`. Its related local checkout is `related/techcoeur-website`; `games-site.patch` contains its full branding change.

Astro checks and the corporate, Games, and Growth builds and existing validations passed using the repository's required Node 24.24.0 runtime. The Games page was reviewed at desktop and mobile widths with the new emblem assets.

## Blockers and release boundary

The separate Next.js community production build fails while prerendering its default error page with `Cannot read properties of null (reading 'useContext')`. This was reproduced on the unchanged main checkout as well as the branding checkout. Community development pages and its existing browser suite pass. Resolve the production build separately before releasing that sub-app.

The Expo app and Astro Games page are ready for review locally. No changes have been merged or deployed, and DNS, hosting, production databases, and API behavior are unchanged. The branding branches can be pushed for review without triggering the app deployment workflow. The current Games portfolio routing and any future app destination need to be respected when planning a release. The existing RuneChronicle workflow deploys on pushes to main/develop; no such push was made.
