# RuneChronicle identity

RuneChronicle is a tabletop campaign chronicle by TechCoeur. Its original geometric D20 contains an angular R rune, with a broken arcane orbit reserved for larger uses. The mark is static so it stays legible and does not distract from reading or play.

## Palette and typography

| Foundation | Color | Use |
| --- | --- | --- |
| Arcane Black | `#20152F` | Dark canvas, ink |
| Royal Purple | `#533675` | Light-mode primary action |
| Mystic Amethyst | `#9676C1` | Facets and supporting accents |
| Antique Gold | `#D4B477` | Dark-mode emblem and small highlights |
| Parchment | `#F5EFE3` | Light canvas, dark-mode text |

Use Cinzel Semibold for the wordmark and short headings, and the system sans-serif for controls and body copy. Gold is an accent, not the main action color. Light mode uses a darker gold (`#76551E`) for readable text. Dark primary buttons use `#76549C` so their white labels remain readable. Foreground links use `colors.accent`, while button fills use `colors.primary`.

The existing Arcane, Gothic, Parchment, and Heroic preference keys and their profile persistence remain supported. Arcane is the default RuneChronicle identity. Alternate themes retain their palette choice and use the same typography, emblem, and endorsement.

## Sources and reuse

- `packages/brand/identity.json`: brand name, tagline, endorsement, foundation colors, and original vector paths shared by both apps.
- `apps/expo/constants/brand.ts`: semantic light and dark Arcane colors and common typography.
- `apps/expo/constants/theme.ts`: resolved theme colors, gradients, buttons, and shadows. Mode resolution includes buttons and logos so they cannot retain the opposite mode's colors.
- `apps/expo/components/BrandMark.tsx`: native/web vector component. The small mark omits the orbit.
- `apps/expo/components/AppLogo.tsx`: emblem with wordmark and TechCoeur attribution.
- `apps/web/src/components/BrandMark.tsx`: community forum rendering of the same paths.
- `apps/web/src/app/globals.css` and `apps/web/tailwind.config.ts`: semantic community colors for both modes.

`mark-dark.svg`, `mark-light.svg`, and `mark-mono.svg` are reusable vector exports. Keep the silhouette and R rune intact, use at least 24px for an in-app mark, leave approximately one sixth of its width clear around it, and use the simplified mark for small navigation uses. Never stretch or rotate the mark. Use the complete wordmark and “by TechCoeur” endorsement at major entry points; the standalone mark is suitable for icons.

Run `pnpm brand:assets` to regenerate the PNG app/adaptive/splash/favicon assets and public SVG and Apple touch icons. The source paths are original artwork and do not use official Dungeons & Dragons logos or symbols.

## Review and verification

Run `pnpm typecheck`, `pnpm test`, `pnpm test:branding`, and `pnpm build:web`. To review the production export locally, run `PORT=4173 node serve-dist.js`, then `pnpm test:branding:browser`. The browser check reads only the Supabase URL from the existing ignored `apps/expo/.env.local`, intercepts HTTP and realtime traffic, uses synthetic campaigns and characters, and mocks authentication. It never signs into or writes to a real account. Screenshots and a check summary are saved under ignored `artifacts/branding/`.

The screenshots cover sign-in, email verification, dashboard, campaigns, characters, character sheet, dice roller, and profile at desktop and mobile widths in both modes. They check runtime errors, horizontal overflow, theme storage, and dice interactions. Native binaries are not built or device-tested by this browser check.

## Project decisions and deployment boundary

This implementation follows the December 15 branding discussions: D20 plus R rune, restrained purple/gold, “Roll the dice. Write your legend.”, and TechCoeur endorsement. It preserves the onboarding/global-search work from commit `e9f7f81` and the light-mode party-member correction from `3f3006f`.

The RuneChronicle deploy workflow identifies `apps/expo` as the app build; `apps/web` is the separate Next.js community forum. A live check on December 15, 2026 found that `games.techcoeur.com` currently serves the Astro TechCoeur Games portfolio (title: “Games — Shared imagination | TechCoeur”), not the Expo app. Its source is `TechCoeur/TechCoeurWebsite`, at baseline commit `685aed2`, matching the recent corporate website work. Do not replace that domain's current routing as part of a branding change.

The related website checkout is `related/techcoeur-website` on its own `codex/runechronicle-branding` branch. It replaces the RC placeholders with the same vector mark and applies purple, parchment, and gold to the Games hero and product artwork. Corporate navigation and the “In development” status remain intact. `games-site.patch` contains the complete five-file change for review or application to that separate repository. Both vector assets come from this brand's exports. The website's Astro checks, all three build targets, and existing build validation pass.

 Pushes to `main` and `develop` trigger deployments. This work stays on `codex/runechronicle-branding`; do not merge, push to deployment branches, or run deployment commands without authorization. No campaign schema, API mutation, or production data migration is part of this change.

The community production build currently fails while prerendering its default error page (`Cannot read properties of null (reading 'useContext')`). The same error was reproduced on the unchanged `main` checkout. Community browser tests can run against its development server; the production build issue needs separate resolution before releasing that sub-app.

## Favicons on every page

`packages/brand/favicon.json` names the content-hashed SVG, 32px PNG, multi-size ICO, and Apple touch icon generated by `pnpm brand:assets`. The Expo shared HTML document and Next.js root metadata use those absolute URLs on all routes. The owned `public/favicon.ico` prevents Expo from injecting an extra unversioned shortcut icon after the declarations. A thicker, orbit-free version of the same D20/R rune stays readable in a 16px browser tab.

The export runs `scripts/check-favicons.mjs` before a deployment can proceed. It checks every emitted HTML page, validates asset hashes in both apps, and inspects each ICO frame for actual gold artwork instead of a solid-color image. Existing browser checks also validate the icon declarations during app navigation and on direct route loads.
