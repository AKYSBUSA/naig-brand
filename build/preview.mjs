// Renders dist/preview.html: a static page reviewers open to see a token change before approving it.
// It uses the generated tokens.css, so what it shows is exactly what the apps get.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function renderPreview({ resolved, contrast, lightNames }) {
  const brandSwatches = Object.entries(resolved.brand)
    .map(([name, b]) => `<figure class="sw"><div class="chip" style="background:${b.hex}"></div><figcaption><strong>${esc(name)}</strong><code>${b.hex.toUpperCase()}</code><span>${esc(b.description)}</span></figcaption></figure>`)
    .join('\n');

  const colorNames = lightNames.filter((n) => resolved.themes.light[n]?.hex);
  const semanticRows = colorNames
    .map((n) => {
      const l = resolved.themes.light[n];
      const d = resolved.themes.dark[n];
      return `<tr><td><code>--${esc(n)}</code></td><td>${cell(l)}</td><td>${cell(d)}</td><td class="from">${esc(l.from ?? '')}</td></tr>`;
    })
    .join('\n');

  const failing = contrast.filter((r) => !r.pass && r.level !== 'info');
  const contrastRows = contrast
    .map((r) => `<tr class="${r.level === 'info' ? 'info' : r.pass ? 'ok' : 'bad'}"><td>${r.theme}</td><td>${esc(r.note ?? '')}</td><td><code>--${esc(r.fg)}</code> on <code>--${esc(r.bg)}</code></td><td>${r.ratio.toFixed(2)}:1</td><td>${r.level === 'info' ? 'info' : `${r.min}:1`}</td><td>${r.level === 'info' ? '-' : r.pass ? 'pass' : 'FAIL'}</td></tr>`)
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NAIG brand preview ${esc(resolved.version)}</title>
<link rel="icon" href="../assets/favicon.png" type="image/png">
<link rel="stylesheet" href="${esc(resolved.fonts.googleFontsUrl)}">
<link rel="stylesheet" href="./tokens.css">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: var(--naig-font-body); background: var(--background); color: var(--foreground); }
  h1, h2, h3 { font-family: var(--naig-font-heading); letter-spacing: -0.02em; }
  main { max-width: 1100px; margin: 0 auto; padding: 24px 16px 64px; }
  header.hero { background: var(--gradient-hero); color: #fff; padding: 32px 16px; }
  header.hero .inner { max-width: 1100px; margin: 0 auto; display: flex; gap: 20px; align-items: center; }
  header.hero img { width: 96px; height: 96px; object-fit: contain; background: #fff; border-radius: var(--radius); }
  header.hero p { margin: 4px 0 0; color: var(--naig-red-onprimary); font-weight: 600; letter-spacing: .2em; text-transform: uppercase; font-size: 12px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; }
  .sw { margin: 0; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: var(--card); }
  .sw .chip { height: 64px; }
  .sw figcaption { padding: 8px 10px; display: grid; gap: 2px; font-size: 13px; }
  .sw span { color: var(--muted-foreground); font-size: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--border); vertical-align: middle; }
  .dot { display: inline-block; width: 18px; height: 18px; border-radius: 4px; border: 1px solid rgb(0 0 0 / .15); vertical-align: middle; margin-right: 6px; }
  td.from { color: var(--muted-foreground); }
  tr.bad td { background: var(--status-danger-bg); color: var(--status-danger-text); font-weight: 600; }
  tr.info td { color: var(--muted-foreground); }
  .themes { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
  .panel { background: var(--background); color: var(--foreground); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
  .card { background: var(--card); color: var(--card-foreground); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow-card); }
  .btn { display: inline-block; border: 0; border-radius: calc(var(--radius) - 4px); padding: 8px 14px; font: 600 14px var(--naig-font-body); margin: 4px 4px 0 0; }
  .btn.primary { background: var(--primary); color: var(--primary-foreground); }
  .btn.secondary { background: var(--secondary); color: var(--secondary-foreground); }
  .btn.destructive { background: var(--destructive); color: var(--destructive-foreground); }
  .btn.outline { background: transparent; color: var(--foreground); border: 1px solid var(--input); }
  .btn:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
  .muted { color: var(--muted-foreground); }
  .pill { display: inline-block; font-size: 12px; padding: 2px 8px; border-radius: 999px; border: 1px solid; margin: 2px; }
  .sidebar { background: var(--sidebar); color: var(--sidebar-foreground); border-radius: var(--radius); padding: 12px; margin-top: 12px; }
  .sidebar div { padding: 6px 10px; border-radius: calc(var(--radius) - 6px); }
  .sidebar .active { background: var(--sidebar-primary); color: var(--sidebar-primary-foreground); }
  .sidebar .hover { background: var(--sidebar-accent); color: var(--sidebar-accent-foreground); }
  .summary { padding: 12px 16px; border-radius: var(--radius); border: 1px solid; }
  .summary.ok { background: var(--status-success-bg); color: var(--status-success-text); border-color: var(--status-success-border); }
  .summary.bad { background: var(--status-danger-bg); color: var(--status-danger-text); border-color: var(--status-danger-border); }
  .type p { margin: 4px 0; }
  .scroll { overflow-x: auto; }
</style>
</head>
<body>
<header class="hero"><div class="inner">
  <img src="../assets/logo-mark.png" alt="NAIG logo mark">
  <div><h1 style="margin:0">NAIG brand preview</h1><p>@akysbusa/naig-brand ${esc(resolved.version)}</p></div>
</div></header>
<main>
  <p class="summary ${failing.length ? 'bad' : 'ok'}">${failing.length ? `${failing.length} contrast check(s) fail. See the table at the bottom.` : `All ${contrast.filter((r) => r.level !== 'info').length} contrast checks pass (WCAG AA).`}</p>

  <h2>Brand colours (marketing-owned)</h2>
  <div class="grid">${brandSwatches}</div>

  <h2>Type</h2>
  <div class="type card">
    <p style="font-family:var(--naig-font-heading);font-size:40px;font-weight:700;letter-spacing:-0.035em">North American Ismaili Games 2027</p>
    <p style="font-family:var(--naig-font-heading);font-size:22px;font-weight:600">Headings: ${esc(resolved.fonts.heading[0])}</p>
    <p>Body text: ${esc(resolved.fonts.body[0])}. The quick brown fox jumps over the lazy dog. 0123456789</p>
    <p class="muted">Muted text for hints and secondary information.</p>
  </div>

  <h2>Light and dark</h2>
  <div class="themes">
    ${themePanel('Light', '')}
    ${themePanel('Dark', 'dark')}
  </div>

  <h2>All app variables</h2>
  <div class="scroll"><table><thead><tr><th>Variable</th><th>Light</th><th>Dark</th><th>From brand token</th></tr></thead><tbody>
  ${semanticRows}
  </tbody></table></div>

  <h2>Contrast checks</h2>
  <div class="scroll"><table><thead><tr><th>Theme</th><th>Where</th><th>Pair</th><th>Ratio</th><th>Needs</th><th>Result</th></tr></thead><tbody>
  ${contrastRows}
  </tbody></table></div>
</main>
</body>
</html>
`;
}

function cell(v) {
  if (!v) return '';
  return `<span class="dot" style="background:${v.css}"></span><code>${esc(v.css)}</code>`;
}

function themePanel(label, cls) {
  const pills = ['neutral', 'info', 'warning', 'success', 'danger']
    .map((s) => `<span class="pill" style="background:var(--status-${s}-bg);color:var(--status-${s}-text);border-color:var(--status-${s}-border)">${s}</span>`)
    .join('');
  return `<section class="panel ${cls}">
      <h3 style="margin-top:0">${label}</h3>
      <div class="card">
        <h3 style="margin:0 0 4px">Card title</h3>
        <p class="muted" style="margin:0 0 8px">Supporting text on a card.</p>
        <button class="btn primary">Primary</button><button class="btn secondary">Register</button><button class="btn destructive">Delete</button><button class="btn outline">Outline</button>
        <p style="margin:12px 0 0"><a href="#" style="color:var(--primary)">A link in primary</a> <span style="color:var(--destructive)">An error message</span></p>
        <p>${pills}</p>
      </div>
      <div class="sidebar"><div class="active">Active item</div><div class="hover">Hovered item</div><div>Item</div></div>
    </section>`;
}
