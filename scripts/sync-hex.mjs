#!/usr/bin/env node
// Keeps each sRGB colour's `components` in step with its `hex`.
//
// Marketing edits the `hex` of a colour. DTCG 2025.10 also needs the numeric `components`,
// which are easy to forget, so:
//   npm run sync-hex          rewrites components from hex in every tokens/*.json file
//   npm run check:hex         (CI) fails if any components disagree with their hex,
//                             and prints the numbers to paste
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatJson, hexToComponents } from './lib/color.mjs';

const check = process.argv.includes('--check');
const dir = new URL('../tokens/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
const problems = [];

for (const file of files) {
  const path = new URL(file, dir);
  const text = readFileSync(path, 'utf8');
  const doc = JSON.parse(text);
  let changed = false;
  walk(doc, [], (node, at) => {
    const v = node.$value;
    if (!v || typeof v !== 'object' || v.colorSpace !== 'srgb' || typeof v.hex !== 'string') return;
    if (!/^#[0-9a-f]{6}$/i.test(v.hex)) {
      problems.push(`${file} ${at.join('.')}: hex "${v.hex}" must look like #0a3161`);
      return;
    }
    const want = hexToComponents(v.hex);
    const same = Array.isArray(v.components) && v.components.length === 3 && v.components.every((c, i) => Math.abs(c - want[i]) < 0.0001);
    if (same) return;
    if (check) {
      problems.push(`${file} ${at.join('.')}: hex ${v.hex} needs "components": [${want.join(', ')}]`);
    } else {
      v.components = want;
      changed = true;
    }
  });
  if (changed) {
    writeFileSync(path, formatJson(doc));
    console.log(`updated ${join('tokens', file)}`);
  }
}

if (problems.length) {
  console.error('Colour hex and components disagree:\n  ' + problems.join('\n  '));
  console.error('\nFix: run `npm run sync-hex`, or paste the numbers above into the file.');
  process.exit(1);
}
if (check) console.log(`hex check passed (${files.length} files)`);

function walk(node, at, fn) {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return;
  if ('$value' in node) fn(node, at);
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) walk(v, [...at, k], fn);
}
