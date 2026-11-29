// Terrazzo plugin that turns the resolved DTCG tokens into everything the NAIG apps consume.
//
//   tokens.css           :root + .dark with the shadcn/ui variable names (Tailwind v4 apps)
//   theme.css            Tailwind v4 `@theme inline` block mapping utilities to those variables
//   fonts.css            Google Fonts @import built from the font tokens
//   tokens-v3.css        the same variables as bare HSL triplets for Tailwind v3 (`hsl(var(--x))`)
//   tailwind-preset.cjs  Tailwind v3 preset (naig-web, until it moves to v4)
//   email.json / .ts / .js / .d.ts   hex constants for HTML email and Supabase auth templates
//   index.js / index.d.ts            JS entry: fonts, Google Fonts URL, resolved colours, email constants
//   tokens.json          resolved values per theme (used by the checks and the site)
//   site/                the brand site for marketing (GitHub Pages): index.html, tokens.css, assets
import { dtcgToCss, dtcgToRgba, dtcgToTriplet, rgbToHex } from '../scripts/lib/color.mjs';
import { evaluate } from '../scripts/lib/contrast.mjs';
import { readFileSync } from 'node:fs';
import { renderSite } from './site.mjs';

const GENERIC_FAMILIES = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong']);
const HEADER = (what) => `/*\n * @akysbusa/naig-brand: ${what}\n * Generated from tokens/*.json by \`npm run build\`. Do not edit; change the tokens instead.\n */\n`;

/** @param {{ fontWeights: { heading: number[], body: number[] }, version: string }} options */
export default function naigPlugin(options) {
  return {
    name: 'naig-brand',
    build({ resolver, outputFile }) {
      const themes = { light: resolver.apply({ theme: 'light' }), dark: resolver.apply({ theme: 'dark' }) };
      const light = semantic(themes.light);
      const dark = semantic(themes.dark);
      const darkOnly = Object.fromEntries(
        Object.entries(dark).filter(([name, t]) => JSON.stringify(t.$value) !== JSON.stringify(light[name]?.$value)),
      );
      const brand = Object.fromEntries(
        Object.entries(themes.light).filter(([id]) => id.startsWith('brand.')).map(([id, t]) => [id.slice('brand.'.length), t]),
      );

      const fonts = {
        heading: light['naig-font-heading'].$value,
        body: light['naig-font-body'].$value,
      };
      const googleFontsUrl = buildGoogleFontsUrl(fonts, options.fontWeights);

      // ---- resolved values (checks, preview, JS entry) ----
      const resolved = {
        version: options.version,
        themes: { light: resolvedVars(light), dark: resolvedVars({ ...light, ...dark }) },
        brand: Object.fromEntries(
          Object.entries(brand).filter(([, t]) => t.$type === 'color').map(([id, t]) => [id.replace(/^color\./, ''), { hex: hexOf(t.$value), description: t.$description ?? '' }]),
        ),
        fonts: { ...fonts, googleFontsUrl },
      };
      outputFile('tokens.json', JSON.stringify(resolved, null, 2) + '\n');

      // ---- Tailwind v4 ----
      outputFile('tokens.css', HEADER('CSS variables (light in :root, dark under .dark)') + block(':root', light, cssValue) + '\n' + block('.dark', darkOnly, cssValue));
      outputFile('theme.css', HEADER('Tailwind v4 theme mapping. Import after "tailwindcss" and tokens.css.') + themeCss(light));
      outputFile('fonts.css', HEADER('web fonts. Import first, before "tailwindcss".') + `@import url("${googleFontsUrl}");\n`);

      // ---- Tailwind v3 ----
      const v3 = (vars) => {
        const out = {};
        for (const [name, t] of Object.entries(vars)) {
          if (name === 'naig-font-heading') out['font-heading'] = t;
          else if (name === 'naig-font-body') out['font-body'] = t;
          else out[name] = t;
          if (name === 'sidebar') out['sidebar-background'] = t; // shadcn v3 name
        }
        return out;
      };
      outputFile('tokens-v3.css', HEADER('Tailwind v3 variables as bare HSL triplets, for hsl(var(--x)). Use with tailwind-preset.cjs.') + block(':root', v3(light), v3Value) + '\n' + block('.dark', v3(darkOnly), v3Value));
      outputFile('tailwind-preset.cjs', tailwindPreset(light, fonts));

      // ---- email ----
      const email = emailBrand(light, { ...light, ...dark }, fonts, googleFontsUrl);
      outputFile('email.json', JSON.stringify(email, null, 2) + '\n');
      const emailTs = `// @akysbusa/naig-brand: email colour constants. Generated; do not edit.\n// Hex only: email clients and Supabase auth templates cannot use CSS variables.\nexport const EMAIL_BRAND = ${JSON.stringify(email, null, 2)} as const;\n\nexport type EmailBrand = typeof EMAIL_BRAND;\n`;
      outputFile('email.ts', emailTs);
      outputFile('email.js', `// @akysbusa/naig-brand: email colour constants. Generated; do not edit.\nexport const EMAIL_BRAND = Object.freeze(${JSON.stringify(email, null, 2)});\n`);
      outputFile('email.d.ts', `export declare const EMAIL_BRAND: ${tsType(email)};\nexport type EmailBrand = typeof EMAIL_BRAND;\n`);

      // ---- JS entry ----
      const colors = { light: hexMap(resolved.themes.light), dark: hexMap(resolved.themes.dark) };
      outputFile('index.js', [
        '// @akysbusa/naig-brand. Generated; do not edit.',
        `export { EMAIL_BRAND } from './email.js';`,
        `export const VERSION = ${JSON.stringify(options.version)};`,
        `export const GOOGLE_FONTS_URL = ${JSON.stringify(googleFontsUrl)};`,
        `export const FONTS = Object.freeze(${JSON.stringify(fonts)});`,
        `export const COLORS = Object.freeze(${JSON.stringify(colors, null, 2)});`,
        '',
      ].join('\n'));
      outputFile('index.d.ts', [
        `export { EMAIL_BRAND, type EmailBrand } from './email.js';`,
        `export declare const VERSION: string;`,
        `export declare const GOOGLE_FONTS_URL: string;`,
        `export declare const FONTS: { readonly heading: readonly string[]; readonly body: readonly string[] };`,
        `export declare const COLORS: { readonly light: Readonly<Record<${unionOf(Object.keys(colors.light))}, string>>; readonly dark: Readonly<Record<${unionOf(Object.keys(colors.dark))}, string>> };`,
        '',
      ].join('\n'));

      // ---- brand site (GitHub Pages) ----
      const tokensCss = HEADER('CSS variables (light in :root, dark under .dark)') + block(':root', light, cssValue) + '\n' + block('.dark', darkOnly, cssValue);
      outputFile('site/index.html', renderSite({ resolved, contrast: evaluate(resolved.themes), email }));
      outputFile('site/tokens.css', tokensCss);
      for (const f of ['logo-mark.png', 'favicon.png', 'favicon.ico']) {
        outputFile(`site/assets/${f}`, readFileSync(new URL(`../assets/${f}`, import.meta.url)));
      }
    },
  };
}

/** Semantic tokens (everything outside brand.*) keyed by CSS variable name. */
function semantic(set) {
  const out = {};
  for (const [id, token] of Object.entries(set)) {
    if (id.startsWith('brand.')) continue;
    const name = id.startsWith('color.') ? id.slice('color.'.length).replace(/\./g, '-') : id.replace(/\./g, '-');
    if (out[name]) throw new Error(`Two tokens map to --${name}`);
    out[name] = token;
  }
  return out;
}

function cssValue(token) {
  const v = token.$value;
  switch (token.$type) {
    case 'color':
      return dtcgToCss(v);
    case 'dimension':
      return `${v.value}${v.unit}`;
    case 'fontFamily':
      return (Array.isArray(v) ? v : [v]).map((f) => (GENERIC_FAMILIES.has(f) ? f : `"${f}"`)).join(', ');
    case 'cubicBezier':
      return `cubic-bezier(${v.join(', ')})`;
    case 'shadow':
      return (Array.isArray(v) ? v : [v])
        .map((s) => `${s.inset ? 'inset ' : ''}${dim(s.offsetX)} ${dim(s.offsetY)} ${dim(s.blur)} ${dim(s.spread)} ${dtcgToCss(s.color)}`)
        .join(', ');
    case 'gradient': {
      const angle = token.$extensions?.['com.naismailigames.brand']?.angle ?? '180deg';
      return `linear-gradient(${angle}, ${v.map((s) => `${dtcgToCss(s.color)} ${Math.round(s.position * 1000) / 10}%`).join(', ')})`;
    }
    default:
      throw new Error(`No CSS output for $type "${token.$type}" (${token.id})`);
  }
}

function v3Value(token) {
  return token.$type === 'color' ? dtcgToTriplet(token.$value) : cssValue(token);
}

function dim(d) {
  return d.value === 0 ? '0' : `${d.value}${d.unit}`;
}

function block(selector, vars, fmt) {
  const lines = Object.entries(vars).map(([name, t]) => {
    const from = t.aliasOf ? ` /* ${t.aliasOf} */` : '';
    return `  --${name}: ${fmt(t)};${from}`;
  });
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

function themeCss(light) {
  const colorNames = Object.entries(light).filter(([, t]) => t.$type === 'color').map(([n]) => n);
  const lines = [
    '@theme inline {',
    '  --radius-sm: calc(var(--radius) - 4px);',
    '  --radius-md: calc(var(--radius) - 2px);',
    '  --radius-lg: var(--radius);',
    '  --radius-xl: calc(var(--radius) + 4px);',
    '  --radius-2xl: calc(var(--radius) + 8px);',
    '  --radius-3xl: calc(var(--radius) + 12px);',
    '  --radius-4xl: calc(var(--radius) + 16px);',
    '  --font-sans: var(--naig-font-body);',
    '  --font-display: var(--naig-font-heading);',
    '  --font-heading: var(--naig-font-heading);',
    '  --font-body: var(--naig-font-body);',
    '  --color-ring-offset-background: var(--background);',
    ...colorNames.map((n) => `  --color-${n}: var(--${n});`),
    '}',
  ];
  return lines.join('\n') + '\n';
}

function tailwindPreset(light, fonts) {
  const c = (n) => `hsl(var(--${n}))`;
  const colors = {
    border: c('border'), input: c('input'), ring: c('ring'), background: c('background'), foreground: c('foreground'),
    primary: { DEFAULT: c('primary'), foreground: c('primary-foreground') },
    secondary: { DEFAULT: c('secondary'), foreground: c('secondary-foreground') },
    destructive: { DEFAULT: c('destructive'), foreground: c('destructive-foreground') },
    muted: { DEFAULT: c('muted'), foreground: c('muted-foreground') },
    accent: { DEFAULT: c('accent'), foreground: c('accent-foreground') },
    popover: { DEFAULT: c('popover'), foreground: c('popover-foreground') },
    card: { DEFAULT: c('card'), foreground: c('card-foreground') },
    sidebar: {
      DEFAULT: c('sidebar-background'), foreground: c('sidebar-foreground'), primary: c('sidebar-primary'),
      'primary-foreground': c('sidebar-primary-foreground'), accent: c('sidebar-accent'),
      'accent-foreground': c('sidebar-accent-foreground'), border: c('sidebar-border'), ring: c('sidebar-ring'),
    },
    naig: {
      blue: c('naig-blue'), 'blue-light': c('naig-blue-light'), 'blue-dark': c('naig-blue-dark'),
      red: c('naig-red'), 'red-light': c('naig-red-light'), 'red-dark': c('naig-red-dark'),
      'red-onprimary': c('naig-red-onprimary'), sand: c('naig-sand'),
    },
    chart: Object.fromEntries([1, 2, 3, 4, 5].map((i) => [i, c(`chart-${i}`)])),
    status: Object.fromEntries(
      ['neutral', 'info', 'warning', 'success', 'danger'].map((s) => [s, { bg: c(`status-${s}-bg`), border: c(`status-${s}-border`), text: c(`status-${s}-text`) }]),
    ),
  };
  for (const name of Object.keys(light)) {
    if (name.startsWith('status-') || name.startsWith('chart-') || name.startsWith('sidebar') || name.startsWith('naig-') || light[name].$type !== 'color') continue;
    const base = name.replace(/-foreground$/, '');
    if (!(base in colors)) throw new Error(`tailwind-preset: no mapping for --${name}`);
  }
  const preset = {
    darkMode: ['class'],
    theme: {
      extend: {
        colors,
        fontFamily: { heading: fonts.heading, body: fonts.body, sans: fonts.body, display: fonts.heading },
        borderRadius: { lg: 'var(--radius)', md: 'calc(var(--radius) - 2px)', sm: 'calc(var(--radius) - 4px)' },
        transitionTimingFunction: { brand: 'var(--ease-brand)' },
      },
    },
  };
  return `// @akysbusa/naig-brand: Tailwind v3 preset. Generated; do not edit.\n// Pair with tokens-v3.css, which defines the variables as bare HSL triplets.\n/** @type {import('tailwindcss').Config} */\nmodule.exports = ${JSON.stringify(preset, null, 2)};\n`;
}

function emailBrand(light, dark, fonts, googleFontsUrl) {
  const h = (vars, n) => hexOf(vars[n].$value);
  const stack = (fam, fallback) => [`'${fam[0]}'`, ...fallback].join(', ');
  return {
    // Same keys as the BRAND constant in the apps' src/lib/email.ts, so it can drop in.
    blue: h(light, 'naig-blue'),
    blueDark: h(light, 'naig-blue-dark'),
    red: h(light, 'naig-red'),
    redLight: h(light, 'naig-red-light'),
    ink: h(light, 'foreground'),
    muted: h(light, 'muted-foreground'),
    hairline: h(light, 'border'),
    bg: h(light, 'muted'),
    paper: h(light, 'background'),
    // Extra names
    navy: h(light, 'naig-blue'),
    navyDark: h(light, 'naig-blue-dark'),
    navyLight: h(light, 'naig-blue-light'),
    redDark: h(light, 'naig-red-dark'),
    sand: h(light, 'naig-sand'),
    white: h(light, 'card'),
    card: h(light, 'card'),
    onNavy: h(light, 'sidebar-foreground'),
    redOnNavy: h(light, 'naig-red-onprimary'),
    // For @media (prefers-color-scheme: dark) blocks
    dark: {
      bg: h(dark, 'background'),
      card: h(dark, 'card'),
      text: h(dark, 'foreground'),
      heading: h(light, 'card'),
      muted: h(dark, 'muted-foreground'),
      tile: h(dark, 'muted'),
      rule: h(dark, 'border'),
      accent: h(dark, 'primary'),
      eyebrow: h(dark, 'naig-red-onprimary'),
      bar: h(dark, 'chart-1'),
      barAlt: h(dark, 'chart-2'),
    },
    fonts: {
      heading: stack(fonts.heading, ["'Segoe UI'", 'Arial', 'sans-serif']),
      body: stack(fonts.body, ['-apple-system', 'BlinkMacSystemFont', "'Segoe UI'", 'Roboto', 'Arial', 'sans-serif']),
      googleFontsUrl,
    },
  };
}

function resolvedVars(vars) {
  const out = {};
  for (const [name, t] of Object.entries(vars)) {
    if (t.$type === 'color') {
      const rgba = dtcgToRgba(t.$value);
      out[name] = { css: dtcgToCss(t.$value), hex: rgbToHex(rgba), rgba: { r: rgba.r, g: rgba.g, b: rgba.b, a: rgba.a }, from: t.aliasOf ?? null };
    } else {
      out[name] = { css: cssValue(t), type: t.$type };
    }
  }
  return out;
}

function hexMap(vars) {
  return Object.fromEntries(Object.entries(vars).filter(([, v]) => v.hex && v.rgba.a === 1).map(([n, v]) => [n, v.hex]));
}

function hexOf(value) {
  const rgba = dtcgToRgba(value);
  if (rgba.a < 1) throw new Error('Email colours must be opaque');
  return rgbToHex(rgba);
}

function buildGoogleFontsUrl(fonts, weights) {
  const fam = (list, w) => `family=${list[0].replace(/ /g, '+')}:wght@${w.join(';')}`;
  const parts = [fam(fonts.heading, weights.heading)];
  if (fonts.body[0] !== fonts.heading[0]) parts.push(fam(fonts.body, weights.body));
  return `https://fonts.googleapis.com/css2?${parts.join('&')}&display=swap`;
}

function tsType(v, indent = '') {
  if (typeof v === 'string') return JSON.stringify(v);
  const next = indent + '  ';
  return `{\n${Object.entries(v).map(([k, x]) => `${next}readonly ${JSON.stringify(k)}: ${tsType(x, next)};`).join('\n')}\n${indent}}`;
}

function unionOf(keys) {
  return keys.map((k) => JSON.stringify(k)).join(' | ');
}
