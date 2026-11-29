import { composite, contrast } from './color.mjs';
import { LEVELS, PAIRS } from './contrast-pairs.mjs';

/**
 * Evaluates every pair in PAIRS for every theme in `resolved` (the `themes` part of dist/tokens.json).
 * Returns one row per pair per theme: { theme, fg, bg, ratio, min, pass, level, note }.
 */
export function evaluate(themes) {
  const rows = [];
  for (const [theme, vars] of Object.entries(themes)) {
    const page = vars.background?.rgba;
    for (const pair of PAIRS) {
      const fg = vars[pair.fg]?.rgba;
      const bgRaw = vars[pair.bg]?.rgba;
      if (!fg || !bgRaw) {
        rows.push({ theme, ...pair, ratio: 0, min: LEVELS[pair.level], pass: false, missing: true });
        continue;
      }
      const bg = bgRaw.a < 1 ? composite(bgRaw, page) : bgRaw;
      const fgFlat = fg.a < 1 ? composite(fg, bg) : fg;
      const ratio = contrast(fgFlat, bg);
      const min = LEVELS[pair.level];
      rows.push({ theme, ...pair, ratio, min, pass: ratio >= min });
    }
  }
  return rows;
}
