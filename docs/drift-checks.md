# Brand drift checks (proposed)

Status, 2026-11-28: check 1 (version alignment) is implemented in the workspace `scripts/check-context.py` as warnings. Checks 2 to 6 are proposals; implement them once at least one app has merged the package (the Ops Hub pilot), so they have something real to run against.

How apps get the brand: `"@akysbusa/naig-brand": "github:AKYSBUSA/naig-brand#vX.Y.Z"` (public repo, git tag, `dist/` committed; no npm registry).

Two layers, because they catch different things:

- **In each app (runs in that app's CI):** a `src/lib/brand.test.ts`. This is the layer that actually blocks a bad merge. The Ops Hub pilot (`naig-ops-hub`, branch `feat/brand-package`) has the first one.
- **In the workspace (`scripts/check-context.py`, runs locally):** cross-repo checks no single repo can make: version alignment, and repos that haven't adopted the package yet.

## Scope rule

A repo is **adopted** when its `package.json` lists `@akysbusa/naig-brand` (normally `github:AKYSBUSA/naig-brand#vX.Y.Z`). Checks 2 to 5 are errors for adopted repos and are skipped for the rest (check 1 lists the rest as warnings). That way, adding the checks doesn't turn the workspace red before the rollout, and a repo can't adopt halfway.

`naig-ops-hub-poc` and `naig-ops-source-sim` are test-only and are excluded unless they adopt.

## Workspace checks for check-context.py

| # | Check | Level | How |
| --- | --- | --- | --- |
| 1 | **Version alignment (implemented).** All adopted repos pin the same tag, and it is the newest `v*` tag in `repos/naig-brand`. A `file:` tarball spec is reported as a pre-release pilot. | warning | `check-context.py` reads each `repos/*/package.json` (`dependencies`, `devDependencies`), takes the `#vX.Y.Z` suffix of a `github:AKYSBUSA/naig-brand` spec, and compares with `git tag --list 'v*' --sort=-v:refname` in `repos/naig-brand`. Repos that don't list the package are not reported yet; once rollout starts, list the non-adopters too. |
| 2 | **No re-declared brand variables.** The app's global stylesheet (`src/styles.css`; `src/index.css` in naig-web) declares none of the variables the package owns, outside a block marked `/* brand-override: <reason> */ ... /* end brand-override */`. This also catches the Lovable agent rewriting `index.css`. | error | Regex on declarations, not usages: `(?<![\w(-])--(background\|foreground\|card\|popover\|primary\|secondary\|muted\|accent\|destructive\|border\|input\|ring\|chart-\|sidebar\|status-\|naig-\|radius\|font-\|gradient-\|shadow-\|ease-)[\w-]*\s*:`. Also require the imports of `@akysbusa/naig-brand/tokens.css` and `theme.css` (Tailwind v4) or `tokens-v3.css` plus the preset in `tailwind.config.ts` (naig-web). |
| 3 | **Asset mirrors.** `public/favicon.ico`, `public/favicon.png` and any `public/email-logo.png` or `src/assets/logo*.png` are byte-identical to a file in `repos/naig-brand/assets/` (same SHA-256 mechanism as the contract mirrors), unless the app imports the asset from the package instead of copying it. | error | Hash each candidate file; it must match one of the brand assets. Report which brand asset is the closest name match when it doesn't. |
| 4 | **Email colours.** Every 6-digit hex literal in `src/lib/email.ts`, `supabase/templates/*.html`, `src/emails/*` and `supabase/functions/**/email*.ts` appears in `repos/naig-brand/dist/email.json` (committed) at the tag the app pins. | error | Collect the hex strings in `email.json` (lowercased); report each stray as `file:line #hex`. |
| 5 | **Fonts.** Google Fonts `family=` names in the app (`src/routes/__root.tsx` `<link>`s, CSS `@import url(...)`) match the package's font tokens (Sora, Manrope), or the app imports `@akysbusa/naig-brand/fonts.css`. No leftover `Inter` or `Outfit` families. | error | Regex `family=([A-Za-z+]+)` and `font-family` strings; compare with `FONTS` in the package's `dist/tokens.json`. |
| 6 | **Off-token colour ratchet.** Count raw Tailwind palette classes (`bg-blue-600`, `text-red-500`, ...) and hex literals in `.tsx` per repo. Fail only if a count goes **up** against a committed baseline file `docs/brand-ratchet.json`. | warning | 2026-11-28 counts from the research: naigreg about 829, volunteer-hub 281, POC 76, command-center 61, sim 6, ops-hub 4, naig-web 4 (hex in `.tsx`: naig-web 14, naigreg 13). |

Also add `naig-brand` to the contract-mirror style report: print the brand version each repo uses, so drift is visible in the normal `check-context.py` output.

## Per-app test (template)

Copy `src/lib/brand.test.ts` from the Ops Hub pilot and adjust the file lists. It checks, inside the app's own CI:

1. the global stylesheet imports the package and re-declares no brand variable (check 2),
2. email templates only use colours from `EMAIL_BRAND` (check 4),
3. favicons are byte-identical to the package's `assets/` (check 3).

For naig-web (Tailwind v3, Lovable), the test should read `src/index.css` and `tailwind.config.ts`, and Lovable's project knowledge should say: "Brand colours, fonts and radius come from @akysbusa/naig-brand. Don't edit them in index.css."

## Rollout order these checks assume

1. naig-ops-hub (pilot, `file:` tarball until the GitHub repo exists; then `github:AKYSBUSA/naig-brand#v0.1.0`).
2. naig-command-center, naig-volunteer-hub, naigreg: one PR each. Each replaces its token blocks, moves `BRAND` in `src/lib/email.ts` to `EMAIL_BRAND` (same keys: `blue`, `blueDark`, `red`, `redLight`, `ink`, `muted`, `hairline`, `bg`), rebrands its Supabase auth templates, and settles its drift items (accent, destructive, muted-foreground, sidebar, `.admin-shell`) against the package's semantic choices.
3. naig-web: preset + `tokens-v3.css`. Its `--accent` changes from red to neutral, and `--sidebar-ring` from red to sand; check the CMS menus and sidebar.
4. Optional: Renovate in each adopted repo to open a PR when naig-brand gets a new tag (Renovate understands `github:` dependencies with tag refs; Dependabot does not bump git tags reliably). Without it, a developer bumps the tag in each app after a release.
5. Then turn checks 2 to 5 on in `check-context.py`.
