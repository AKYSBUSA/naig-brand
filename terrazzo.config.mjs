// Terrazzo build config. `npm run build` runs `tz build`, which validates the DTCG files
// (tokens/naig.resolver.json pulls in the brand and semantic files) and runs the plugin below.
import { readFileSync } from 'node:fs';
import { defineConfig } from '@terrazzo/cli';
import naig from './build/naig-plugin.mjs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  tokens: ['./tokens/naig.resolver.json'],
  outDir: './dist/',
  plugins: [
    naig({
      version,
      // Weights requested from Google Fonts. Update if marketing picks a font without these weights.
      fontWeights: { heading: [400, 500, 600, 700, 800], body: [300, 400, 500, 600, 700, 800] },
    }),
  ],
});
