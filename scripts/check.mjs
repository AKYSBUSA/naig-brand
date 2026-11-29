#!/usr/bin/env node
// Checks the built package. Run after `npm run build` (`npm run check` does both).
//
//   1. Contract: every CSS variable the NAIG apps rely on exists in tokens.css, tokens-v3.css and
//      theme.css. Removing or renaming one is a breaking change (major version).
//   2. Contrast: every pair in scripts/lib/contrast-pairs.mjs meets WCAG AA in light and dark.
//
// In GitHub Actions it also writes the contrast table to the job summary, so reviewers see it
// on the pull request without opening the preview.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { evaluate } from './lib/contrast.mjs';

const dist = new URL('../dist/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dist), 'utf8');
const errors = [];

// ---- 1. contract ----
const SHADCN = ['background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'primary', 'primary-foreground',
  'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent', 'accent-foreground', 'destructive', 'destructive-foreground',
  'border', 'input', 'ring', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'];
const SIDEBAR = ['sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground', 'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring'];
const STATUS = ['neutral', 'info', 'warning', 'success', 'danger'].flatMap((s) => ['bg', 'border', 'text'].map((p) => `status-${s}-${p}`));
const BRAND = ['naig-blue', 'naig-blue-light', 'naig-blue-dark', 'naig-red', 'naig-red-light', 'naig-red-dark', 'naig-red-onprimary', 'naig-sand'];
const OTHER = ['chart-series-1', 'chart-series-2', 'chart-series-3', 'chart-series-4', 'chart-series-5', 'chart-line-3', 'radius',
  'gradient-hero', 'gradient-red', 'gradient-card', 'gradient-veil', 'shadow-card', 'shadow-card-hover', 'shadow-red', 'ease-brand'];
const REQUIRED = [...SHADCN, ...SIDEBAR, ...STATUS, ...BRAND, ...OTHER];
const THEMED = [...SHADCN, ...SIDEBAR, ...STATUS]; // must have a dark value (explicit or inherited)

for (const f of ['tokens.css', 'theme.css', 'fonts.css', 'tokens-v3.css', 'tailwind-preset.cjs', 'email.json', 'email.ts', 'email.js', 'email.d.ts', 'index.js', 'index.d.ts', 'tokens.json', 'site/index.html', 'site/tokens.css', 'site/assets/logo-mark.png']) {
  if (!existsSync(new URL(f, dist))) errors.push(`dist/${f} missing (did the build run?)`);
}
if (errors.length) fail();

const tokensCss = read('tokens.css');
const v3Css = read('tokens-v3.css');
const themeCss = read('theme.css');
const rootOf = (css) => css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
for (const name of REQUIRED) {
  if (!new RegExp(`--${name}:`).test(rootOf(tokensCss))) errors.push(`tokens.css :root is missing --${name}`);
  const v3Name = { sidebar: 'sidebar-background' }[name] ?? name;
  if (!new RegExp(`--${v3Name}:`).test(rootOf(v3Css))) errors.push(`tokens-v3.css :root is missing --${v3Name}`);
}
for (const name of [...SHADCN, ...SIDEBAR, ...STATUS, ...BRAND]) {
  if (!themeCss.includes(`--color-${name}: var(--${name});`)) errors.push(`theme.css does not map --color-${name}`);
}
for (const f of ['--font-sans:', '--font-display:', '--radius-lg:']) if (!themeCss.includes(f)) errors.push(`theme.css is missing ${f}`);
if (!/@import url\("https:\/\/fonts\.googleapis\.com\/css2\?family=/.test(read('fonts.css'))) errors.push('fonts.css has no Google Fonts import');

const resolved = JSON.parse(read('tokens.json'));
for (const name of THEMED) {
  if (!resolved.themes.dark[name]) errors.push(`no dark value for --${name}`);
}
const email = JSON.parse(read('email.json'));
const hexes = JSON.stringify(email).match(/"#[0-9a-f]{6}"/g) ?? [];
if (hexes.length < 10) errors.push('email.json has too few colours');
if (/"#[0-9A-F]*[A-F][0-9A-F]*"/.test(JSON.stringify(email))) errors.push('email.json colours must be lowercase hex');

// ---- 2. contrast ----
const rows = evaluate(resolved.themes);
const gating = rows.filter((r) => r.level !== 'info');
const failing = gating.filter((r) => !r.pass);
for (const r of failing) {
  errors.push(r.missing
    ? `[${r.theme}] contrast pair --${r.fg} / --${r.bg}: variable missing`
    : `[${r.theme}] ${r.note}: --${r.fg} on --${r.bg} is ${r.ratio.toFixed(2)}:1, needs ${r.min}:1`);
}

const table = [
  '| Theme | Where | Pair | Ratio | Needs | Result |',
  '|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.theme} | ${r.note} | \`--${r.fg}\` on \`--${r.bg}\` | ${r.ratio.toFixed(2)}:1 | ${r.level === 'info' ? 'info' : `${r.min}:1`} | ${r.level === 'info' ? '-' : r.pass ? 'pass' : '**FAIL**'} |`),
].join('\n');
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Brand contrast (WCAG AA)\n\n${failing.length ? `**${failing.length} failing**` : `All ${gating.length} checks pass.`} Download the \`brand-site\` artifact and open \`index.html\` to see the change.\n\n${table}\n`);
}

if (errors.length) fail();
console.log(`contract: ${REQUIRED.length} variables present in tokens.css, tokens-v3.css and theme.css`);
console.log(`contrast: ${gating.length} pairs pass WCAG AA across light and dark (${rows.length - gating.length} informational)`);
for (const r of rows.filter((x) => x.level === 'info')) console.log(`  info [${r.theme}] ${r.note}: ${r.ratio.toFixed(2)}:1`);

function fail() {
  console.error('Brand check failed:\n  ' + errors.join('\n  '));
  process.exit(1);
}
