// Small colour helpers shared by the build plugin and the checks.
// No dependencies on purpose: the maths is short and the package must stay easy to audit.

/** "#0a3161" or "#0a3161cc" -> { r, g, b, a } with r/g/b in 0..255 and a in 0..1 */
export function hexToRgba(hex) {
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(hex.trim());
  if (!m) throw new Error(`Not a 6- or 8-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: m[2] ? parseInt(m[2], 16) / 255 : 1 };
}

export function rgbToHex({ r, g, b }) {
  return '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
}

export function hslToRgb(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
}

export function rgbToHsl({ r, g, b }) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

/**
 * DTCG 2025.10 colour value -> { r, g, b, a } (0..255, alpha 0..1).
 * Supports the two colour spaces this package uses: "srgb" (components 0..1, or the hex when
 * present) and "hsl" (hue 0..360, saturation and lightness 0..100).
 */
export function dtcgToRgba(value) {
  if (!value || typeof value !== 'object') throw new Error(`Not a DTCG colour: ${JSON.stringify(value)}`);
  const a = value.alpha ?? 1;
  const c = value.components.map((v) => (v === 'none' ? 0 : v));
  if (value.colorSpace === 'srgb') {
    // The hex is what people edit, so it wins; scripts/sync-hex.mjs keeps components in step.
    if (typeof value.hex === 'string') return { ...hexToRgba(value.hex), a };
    return { r: c[0] * 255, g: c[1] * 255, b: c[2] * 255, a };
  }
  if (value.colorSpace === 'hsl') return { ...hslToRgb(c[0], c[1], c[2]), a };
  throw new Error(`Unsupported colorSpace "${value.colorSpace}". Use "srgb" or "hsl".`);
}

/** sRGB components (0..1, 4 decimals) for a hex string, as DTCG wants them. */
export function hexToComponents(hex) {
  const { r, g, b } = hexToRgba(hex);
  return [r, g, b].map((v) => Math.round((v / 255) * 10000) / 10000);
}

const round1 = (n) => Math.round(n * 10) / 10;
const fmt = (n) => String(round1(n));

/** CSS text for a DTCG colour. Keeps hsl sources as hsl(), opaque srgb as hex, alpha srgb as rgb(). */
export function dtcgToCss(value) {
  const rgba = dtcgToRgba(value);
  if (value.colorSpace === 'hsl') {
    const [h, s, l] = value.components;
    return rgba.a < 1 ? `hsl(${fmt(h)} ${fmt(s)}% ${fmt(l)}% / ${rgba.a})` : `hsl(${fmt(h)} ${fmt(s)}% ${fmt(l)}%)`;
  }
  if (rgba.a < 1) return `rgb(${Math.round(rgba.r)} ${Math.round(rgba.g)} ${Math.round(rgba.b)} / ${rgba.a})`;
  return (value.hex ?? rgbToHex(rgba)).toLowerCase();
}

/** Bare HSL triplet for Tailwind v3 `hsl(var(--x))` usage, e.g. "213 81% 21%" (alpha appended with "/"). */
export function dtcgToTriplet(value) {
  const rgba = dtcgToRgba(value);
  const { h, s, l } = value.colorSpace === 'hsl'
    ? { h: value.components[0], s: value.components[1], l: value.components[2] }
    : rgbToHsl(rgba);
  const base = `${fmt(h)} ${fmt(s)}% ${fmt(l)}%`;
  return rgba.a < 1 ? `${base} / ${rgba.a}` : base;
}

/** Source-over composite of a (possibly translucent) colour on an opaque backdrop. */
export function composite(fg, bg) {
  const a = fg.a ?? 1;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}

function channel(v) {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance({ r, g, b }) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.x contrast ratio. */
export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

/** JSON.stringify with 2-space indent, but arrays of numbers/strings kept on one line (easier to read and edit). */
export function formatJson(doc) {
  return (
    JSON.stringify(doc, null, 2).replace(/\[\s*\n([^\[\]{}]*?)\n\s*\]/g, (_, inner) =>
      '[' + inner.split('\n').map((s) => s.trim()).join(' ') + ']',
    ) + '\n'
  );
}
