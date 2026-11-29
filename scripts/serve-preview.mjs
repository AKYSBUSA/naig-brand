#!/usr/bin/env node
// Serves the package folder so dist/preview.html can load ../assets and ./tokens.css.
// Usage: npm run preview   (then open the printed URL)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const types = { '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.js': 'text/javascript' };
const port = Number(process.env.PORT ?? 8090);

createServer(async (req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'dist/preview.html';
  const file = resolve(root, rel);
  if (file !== root && !file.startsWith(root + sep)) return res.writeHead(400).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Brand preview: http://127.0.0.1:${port}/dist/preview.html`));
