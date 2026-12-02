# Changelog

Releases are git tags (`vX.Y.Z`); apps install `github:AKYSBUSA/naig-brand#vX.Y.Z`. Nothing is published to npm.

## Unreleased

- Chart colours from the NAIG brand. `--chart-1` to `--chart-5` (categories): navy, red, navy-light, gold (sand darkened to #9C7430), slate. `--chart-series-1` to `--chart-series-5` (ordered series such as funnel stages): navy-dark, navy-light, #4A76AD, #6A8FBF, slate. `--chart-line-3`: gold. Dark mode gets light navy, red-light, light gold and light slate equivalents. Replaces the generic Radix blue, red, amber and green chart values. Every chart colour now has a 3:1 contrast check on cards.

## 0.1.0 (not tagged yet)

- First version. Brand baseline: the public site (naig-web) as of 2026-11-28: Deep Navy #0A3161, NAIG Red #D80621, Sand #F2E6D2, Sora and Manrope, 1rem radius, naig-web logo and favicon.
- Outputs (committed in `dist/`): tokens.css, theme.css (Tailwind v4), fonts.css, tokens-v3.css and tailwind-preset.cjs (Tailwind v3), email constants (JSON, JS, TS), resolved tokens.json.
- Brand site for marketing (`dist/site/`, GitHub Pages): colours, fonts, logo downloads, light and dark examples, sample email, contrast results, how to request a change.
- Brand-change issue form and PR template.
- Checks: DTCG validation (Terrazzo), variable contract, WCAG AA contrast in light and dark, hex sync, committed `dist/` matches a fresh build.
