# AGENTS.md: naig-brand

The NAIG 2027 brand package `@akysbusa/naig-brand`: W3C DTCG 2025.10 token files, a Terrazzo build that emits the CSS variables, Tailwind v4 theme, Tailwind v3 preset and email constants every NAIG app consumes, plus the logo and favicon. Not an app: no server, no database, no Supabase.

## Commands

```bash
npm ci
npm run build       # tz build -> dist/ (gitignored)
npm run check       # build + contract + WCAG AA contrast + hex sync; must pass before a PR
npm run lint        # tz check (DTCG validation)
npm run sync-hex    # after editing a hex, rewrite its components
npm run preview     # http://127.0.0.1:8090/dist/preview.html
npm pack            # local tarball for piloting in an app
```

## Ownership (enforce in review)

- `tokens/brand.tokens.json`, `assets/`, `BRAND.md`: marketing-owned. Keep names stable; marketing edits `hex` values. Don't restructure this file without a marketing reviewer.
- `tokens/semantic*.tokens.json`, `tokens/naig.resolver.json`, `build/`, `scripts/`: developer-owned.
- Semantic tokens alias brand tokens (`{brand.color.navy}`) wherever a brand colour is meant. Literal values are for derived UI shades (dark theme, sidebar shades, Radix status scales) only.

## Rules

- **Variable names are the contract.** CSS variable = semantic token path without the leading `color`, joined with `-` (`color.sidebar-ring` -> `--sidebar-ring`). Renaming or removing one is a major release; `scripts/check.mjs` lists the required set. Add new required names there when apps start relying on them.
- **Contrast gates the build.** Every pair in `scripts/lib/contrast-pairs.mjs` must meet WCAG AA in light and dark. Fix the colour; never lower the threshold or drop a pair to make a change pass.
- sRGB colours: the `hex` is authoritative and `components` must match it (`npm run check:hex`). Supported colour spaces: `srgb`, `hsl`.
- Never hand-edit `dist/`. Never commit `dist/` or `*.tgz`.
- Don't add runtime dependencies. The package ships static files and generated JS only.
- No secrets or personal data here: this repo and the npm package are public.
- Publishing happens only through `.github/workflows/release.yml` on a version tag, after review. Never `npm publish` from a laptop.

## Related NAIG systems

Consumed at build time by every app: `naig-ops-hub` (pilot), then `naig-command-center`, `naig-volunteer-hub`, `naigreg`, and `naig-web` (Tailwind v3 preset). Each app keeps its own `email.ts` and Supabase auth templates, copied from the generated `email.json` and guarded by a test in that app. Proposed workspace drift checks: `docs/drift-checks.md`.

When checked out inside the NAIG workspace, the cross-repo map is `../../docs/system-map.md`.
