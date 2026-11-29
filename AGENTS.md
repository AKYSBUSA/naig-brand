# AGENTS.md: naig-brand

The NAIG 2027 brand package `@akysbusa/naig-brand`: W3C DTCG 2025.10 token files, a Terrazzo build that emits the CSS variables, Tailwind v4 theme, Tailwind v3 preset and email constants every NAIG app consumes, the logo and favicon, and a brand site for marketing (GitHub Pages). Public repo, installed by git tag (`github:AKYSBUSA/naig-brand#vX.Y.Z`); no npm registry. Not an app: no server, no database, no Supabase.

## Commands

```bash
npm ci
npm run build       # tz build -> dist/ (committed; rebuild and commit with every token change)
npm run check       # build + contract + WCAG AA contrast + hex sync; must pass before a PR
npm run check:dist  # fails if committed dist/ differs from a fresh build (CI)
npm run lint        # tz check (DTCG validation)
npm run sync-hex    # after editing a hex, rewrite its components
npm run preview     # brand site on http://127.0.0.1:8090/
```

## Ownership (enforce in review)

- `tokens/brand.tokens.json`, `assets/`, `BRAND.md`: marketing-owned. Keep names stable; marketing edits `hex` values. Don't restructure this file without a marketing reviewer.
- `tokens/semantic*.tokens.json`, `tokens/naig.resolver.json`, `build/`, `scripts/`, `.github/`: developer-owned.
- Semantic tokens alias brand tokens (`{brand.color.navy}`) wherever a brand colour is meant. Literal values are for derived UI shades (dark theme, sidebar shades, Radix status scales) only.
- Marketing is non-technical: they request changes through `.github/ISSUE_TEMPLATE/brand-change.yml` and approve PRs from the brand site preview. Keep `BRAND.md` and the site (`build/site.mjs`) in plain language.

## Rules

- **Variable names are the contract.** CSS variable = semantic token path without the leading `color`, joined with `-` (`color.sidebar-ring` -> `--sidebar-ring`). Renaming or removing one is a major release; `scripts/check.mjs` lists the required set. Add new required names there when apps start relying on them.
- **Contrast gates the build.** Every pair in `scripts/lib/contrast-pairs.mjs` must meet WCAG AA in light and dark. Fix the colour; never lower the threshold or drop a pair to make a change pass.
- sRGB colours: the `hex` is authoritative and `components` must match it (`npm run check:hex`). Supported colour spaces: `srgb`, `hsl`.
- `dist/` is generated and committed, because git-tag installs don't build. Never hand-edit it; rebuild and commit it in the same commit as the token change. Builds must stay deterministic (no dates or random ids in output).
- Keep the `exports` map in `package.json` working for a git install; apps import only the paths it lists.
- Keep `"private": true`. Never `npm publish`. Releases are git tags: bump `version`, rebuild, commit, tag `vX.Y.Z`.
- Don't add runtime dependencies. The package ships static files and generated JS only.
- No secrets or personal data: this repo and its Pages site are public.

## Related NAIG systems

Installed by git tag in every app: `naig-ops-hub` (pilot), then `naig-command-center`, `naig-volunteer-hub`, `naigreg`, and `naig-web` (Tailwind v3 preset). Each app keeps its own Supabase auth templates, coloured from the generated `email.json` and guarded by a test in that app. Proposed workspace drift checks: `docs/drift-checks.md`.

When checked out inside the NAIG workspace, the cross-repo map is `../../docs/system-map.md`.
