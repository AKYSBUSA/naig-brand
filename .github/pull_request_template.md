## What changes

<!-- In plain language: which colour, font, logo or mapping changes, from what to what. -->

Closes #<!-- brand change request number, if any -->

## Preview

<!-- Required for any change that affects how things look. Either:
     - attach screenshots of the affected sections of the brand site, or
     - link the "brand-site" artifact from this PR's CI run (Checks > CI > Artifacts; open index.html). -->

- [ ] Screenshot or link to the brand site preview added
- [ ] Contrast check passes (CI "Contract and WCAG contrast")
- [ ] `dist/` rebuilt and committed (`npm run build`)

## Who approves

- Brand values (`tokens/brand.tokens.json`, `assets/`, `BRAND.md`): a marketing owner **and** a developer.
- Mappings, build and checks: a developer.

## After merge

A developer tags the release (`git tag vX.Y.Z && git push --tags`) and bumps `github:AKYSBUSA/naig-brand#vX.Y.Z` in each app.
