// Renders the brand site (dist/site/index.html), published to GitHub Pages on every merge to main.
//
// Audience: marketing and anyone who needs the brand, not developers. Plain language first;
// developer notes sit at the very end. The page uses the generated tokens.css, so what it shows
// is exactly what the apps get. Output must be deterministic (no dates): CI compares dist/ with
// a fresh build.

const REPO = 'https://github.com/AKYSBUSA/naig-brand';
const ISSUE_URL = `${REPO}/issues/new?template=brand-change.yml`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const GROUPS = [
  { title: 'Navy', intro: 'Our main colour. Use it for headings, buttons, links and large brand areas.', names: ['navy', 'navy-light', 'navy-dark'] },
  { title: 'Red', intro: 'Our accent. Use it for the one thing you most want people to do, such as Register. Red also signals errors, so use it sparingly.', names: ['red', 'red-light', 'red-dark'] },
  { title: 'Sand', intro: 'A warm supporting colour for panels, highlights and text on navy.', names: ['sand', 'sand-light'] },
  { title: 'Text and backgrounds', intro: 'Quiet colours for reading text, page backgrounds and dividers.', names: ['ink', 'slate', 'paper', 'stone-100', 'stone-200', 'white'] },
];

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex) {
  const c = hexToRgb(hex).map((v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** White or ink text, whichever reads better on this colour. */
function textOn(hex, ink) {
  const l = luminance(hex);
  const vsWhite = 1.05 / (l + 0.05);
  const vsInk = (l + 0.05) / (luminance(ink) + 0.05);
  return vsWhite >= vsInk ? '#ffffff' : ink;
}

export function renderSite({ resolved, contrast, email }) {
  const brand = resolved.brand;
  const ink = brand.ink?.hex ?? '#000000';
  const grouped = new Set(GROUPS.flatMap((g) => g.names));
  const others = Object.keys(brand).filter((n) => !grouped.has(n));
  const groups = others.length ? [...GROUPS, { title: 'Other', intro: '', names: others }] : GROUPS;

  const swatch = (name) => {
    const b = brand[name];
    if (!b) return '';
    const hex = b.hex.toUpperCase();
    const [r, g, bl] = hexToRgb(b.hex);
    return `<li class="swatch">
        <div class="chip" style="background:${b.hex};color:${textOn(b.hex, ink)}"><span>${esc(name)}</span></div>
        <div class="meta">
          <p class="hex"><code>${hex}</code><button type="button" class="copy" data-copy="${hex}" aria-label="Copy ${hex}">Copy</button></p>
          <p class="rgb">RGB ${r}, ${g}, ${bl}</p>
          <p class="use">${esc(b.description)}</p>
        </div>
      </li>`;
  };

  const colourSections = groups
    .map((g) => `<div class="group"><h3>${esc(g.title)}</h3>${g.intro ? `<p class="lead">${esc(g.intro)}</p>` : ''}<ul class="swatches">${g.names.map(swatch).join('')}</ul></div>`)
    .join('\n');

  // Contrast: one row per pair, light and dark side by side.
  const byPair = new Map();
  for (const r of contrast) {
    const key = `${r.fg}|${r.bg}`;
    if (!byPair.has(key)) byPair.set(key, { note: r.note, level: r.level, fg: r.fg, bg: r.bg });
    byPair.get(key)[r.theme] = r;
  }
  const verdict = (r) => {
    if (!r) return '<td>-</td>';
    if (r.level === 'info') return `<td class="muted">${r.ratio.toFixed(1)}:1</td>`;
    return `<td class="${r.pass ? 'pass' : 'fail'}"><span class="badge">${r.pass ? 'Pass' : 'Fail'}</span> ${r.ratio.toFixed(1)}:1</td>`;
  };
  const gating = contrast.filter((r) => r.level !== 'info');
  const failing = gating.filter((r) => !r.pass);
  const contrastRows = [...byPair.values()]
    .map((p) => `<tr><td>${esc(p.note)}<br><span class="muted small"><code>--${esc(p.fg)}</code> on <code>--${esc(p.bg)}</code></span></td><td class="muted">${p.level === 'text' ? 'Text, 4.5:1' : p.level === 'ui' ? 'Shapes, 3:1' : 'Not checked'}</td>${verdict(p.light)}${verdict(p.dark)}</tr>`)
    .join('\n');

  const heading = resolved.fonts.heading[0];
  const body = resolved.fonts.body[0];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NAIG 2027 brand</title>
<meta name="description" content="Colours, fonts, logo and examples for the North American Ismaili Games 2027 brand.">
<link rel="icon" href="assets/favicon.ico" sizes="any">
<link rel="icon" href="assets/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(resolved.fonts.googleFontsUrl)}">
<link rel="stylesheet" href="tokens.css">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; scroll-padding-top: 72px; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
  body { margin: 0; font-family: var(--naig-font-body); font-size: 16px; line-height: 1.6; background: var(--background); color: var(--foreground); -webkit-font-smoothing: antialiased; }
  h1, h2, h3, h4 { font-family: var(--naig-font-heading); letter-spacing: -0.02em; line-height: 1.2; margin: 0 0 .5em; }
  h2 { font-size: clamp(1.6rem, 3vw, 2.1rem); }
  h3 { font-size: 1.2rem; }
  p { margin: 0 0 1em; }
  a { color: var(--primary); }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: .9em; }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 0 16px; }
  .muted { color: var(--muted-foreground); }
  .small { font-size: .85rem; }
  .lead { color: var(--muted-foreground); max-width: 60ch; }

  .skip { position: absolute; left: -999px; top: 8px; background: var(--card); padding: 8px 12px; border-radius: 8px; z-index: 50; }
  .skip:focus { left: 16px; }

  nav.top { position: sticky; top: 0; z-index: 20; background: color-mix(in srgb, var(--background) 92%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); }
  nav.top .wrap { display: flex; align-items: center; gap: 16px; height: 60px; }
  nav.top .brand { display: flex; align-items: center; gap: 10px; font-family: var(--naig-font-heading); font-weight: 700; color: var(--foreground); text-decoration: none; white-space: nowrap; }
  nav.top .brand img { width: 32px; height: 32px; }
  nav.top ul { display: flex; gap: 4px; list-style: none; margin: 0 0 0 auto; padding: 0; overflow-x: auto; scrollbar-width: none; }
  nav.top ul a { display: block; padding: 6px 10px; border-radius: 999px; color: var(--foreground); text-decoration: none; font-size: .9rem; white-space: nowrap; }
  nav.top ul a:hover { background: var(--accent); }
  @media (max-width: 760px) { nav.top ul { display: none; } }

  header.hero { background: var(--gradient-hero); color: #fff; }
  header.hero .wrap { display: grid; grid-template-columns: 1fr auto; gap: 32px; align-items: center; padding-top: 64px; padding-bottom: 64px; }
  header.hero .kicker { font-family: var(--naig-font-heading); font-weight: 600; font-size: .75rem; letter-spacing: .22em; text-transform: uppercase; color: var(--naig-red-onprimary); margin-bottom: 12px; }
  header.hero h1 { font-size: clamp(2.2rem, 6vw, 3.6rem); letter-spacing: -0.035em; margin-bottom: 16px; }
  header.hero p.intro { font-size: 1.15rem; max-width: 56ch; color: #f8f2e7; }
  header.hero .mark { width: clamp(120px, 22vw, 220px); aspect-ratio: 1; background: #fff; border-radius: 28px; padding: 16px; box-shadow: var(--shadow-card-hover); }
  header.hero .mark img { width: 100%; height: 100%; object-fit: contain; }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
  @media (max-width: 640px) { header.hero .wrap { grid-template-columns: 1fr; padding-top: 40px; padding-bottom: 40px; } header.hero .mark { order: -1; } }

  section { padding: 56px 0; border-bottom: 1px solid var(--border); }
  section:nth-of-type(even) { background: var(--card); }

  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid transparent; border-radius: calc(var(--radius) - 4px); padding: 10px 18px; font: 600 .95rem var(--naig-font-body); text-decoration: none; cursor: pointer; transition: background .2s var(--ease-brand), box-shadow .2s var(--ease-brand); }
  .btn:focus-visible, .copy:focus-visible, nav.top a:focus-visible, input:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
  .btn.primary { background: var(--primary); color: var(--primary-foreground); box-shadow: var(--shadow-card); }
  .btn.secondary { background: var(--secondary); color: var(--secondary-foreground); box-shadow: var(--shadow-red); }
  .btn.destructive { background: var(--destructive); color: var(--destructive-foreground); }
  .btn.outline { background: transparent; color: var(--foreground); border-color: var(--input); }
  .btn.on-dark { background: #fff; color: var(--naig-blue); }
  .btn.ghost-dark { background: transparent; color: #fff; border-color: rgb(255 255 255 / .5); }

  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
  .card { background: var(--card); color: var(--card-foreground); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow-card); }
  section:nth-of-type(even) .card { background: var(--background); }
  .card h3 { margin-bottom: 6px; }

  .group { margin-top: 32px; }
  .swatches { list-style: none; padding: 0; margin: 12px 0 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
  .swatch { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: var(--card); }
  section:nth-of-type(even) .swatch { background: var(--background); }
  .swatch .chip { height: 110px; display: flex; align-items: flex-end; padding: 12px; font-family: var(--naig-font-heading); font-weight: 600; border-bottom: 1px solid var(--border); }
  .swatch .meta { padding: 12px; }
  .swatch .meta p { margin: 0 0 4px; }
  .swatch .hex { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 700; }
  .swatch .rgb { font-size: .85rem; color: var(--muted-foreground); }
  .swatch .use { font-size: .9rem; }
  .copy { border: 1px solid var(--border); background: transparent; color: var(--foreground); border-radius: 999px; padding: 2px 10px; font: 600 .75rem var(--naig-font-body); cursor: pointer; }

  .type-specimen { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
  .type-specimen .big { font-size: clamp(3rem, 8vw, 5rem); line-height: 1; margin: 8px 0 16px; }
  .weights span { display: inline-block; margin: 0 14px 6px 0; }
  .scale p { margin: 0 0 10px; }

  .logos { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
  .logo-tile { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: var(--background); }
  .logo-tile .art { aspect-ratio: 16 / 10; display: grid; place-items: center; padding: 16px; }
  .logo-tile .art img { max-width: 100%; max-height: 100%; object-fit: contain; }
  .logo-tile .art.navy { background: var(--naig-blue); }
  .logo-tile .art.navy img { background: #fff; border-radius: 20px; padding: 10px; max-height: 70%; }
  .logo-tile .meta { padding: 14px; border-top: 1px solid var(--border); }
  .dodont { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-top: 24px; }
  .dodont ul { margin: 0; padding-left: 20px; }

  .themes { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
  .panel { background: var(--background); color: var(--foreground); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
  .panel > h3 { display: flex; justify-content: space-between; align-items: center; }
  .panel .card { background: var(--card); margin-bottom: 14px; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; }
  .alert { border: 1px solid; border-radius: calc(var(--radius) - 4px); padding: 10px 14px; margin: 0 0 8px; font-size: .92rem; }
  .alert strong { display: block; }
  .pill { display: inline-block; font-size: .78rem; font-weight: 600; padding: 2px 10px; border-radius: 999px; border: 1px solid; }
  label.field { display: block; font-weight: 600; font-size: .9rem; margin-bottom: 4px; }
  input.field { width: 100%; padding: 9px 12px; border-radius: calc(var(--radius) - 4px); border: 1px solid var(--input); background: var(--card); color: var(--foreground); font: inherit; }
  .hint { font-size: .85rem; color: var(--muted-foreground); margin: 4px 0 0; }
  .err { font-size: .85rem; color: var(--destructive); margin: 4px 0 0; }
  .side { display: grid; grid-template-columns: 170px 1fr; border-radius: var(--radius); overflow: hidden; border: 1px solid var(--border); min-height: 180px; }
  .side nav { background: var(--sidebar); color: var(--sidebar-foreground); padding: 12px; font-size: .9rem; }
  .side nav div { padding: 7px 10px; border-radius: calc(var(--radius) - 8px); margin-bottom: 2px; }
  .side nav .active { background: var(--sidebar-primary); color: var(--sidebar-primary-foreground); font-weight: 600; }
  .side nav .hover { background: var(--sidebar-accent); color: var(--sidebar-accent-foreground); }
  .side .content { background: var(--card); padding: 14px; }
  .bars { display: flex; align-items: flex-end; gap: 8px; height: 70px; margin-top: 8px; }
  .bars span { flex: 1; border-radius: 4px 4px 0 0; }

  .email-frame { max-width: 640px; margin: 0 auto; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-card); }
  .email-frame .chrome { background: var(--muted); padding: 10px 14px; font-size: .85rem; color: var(--muted-foreground); border-bottom: 1px solid var(--border); }
  .email-frame .chrome strong { color: var(--foreground); }

  .summary { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: var(--radius); border: 1px solid; margin-bottom: 20px; }
  .summary.ok { background: var(--status-success-bg); color: var(--status-success-text); border-color: var(--status-success-border); }
  .summary.bad { background: var(--status-danger-bg); color: var(--status-danger-text); border-color: var(--status-danger-border); }
  .table-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); }
  table { width: 100%; border-collapse: collapse; font-size: .92rem; min-width: 620px; }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); vertical-align: top; }
  thead th { background: var(--muted); font-family: var(--naig-font-heading); font-size: .85rem; }
  tbody tr:last-child td { border-bottom: 0; }
  td .badge { display: inline-block; font-size: .75rem; font-weight: 700; padding: 1px 8px; border-radius: 999px; margin-right: 4px; }
  td.pass .badge { background: var(--status-success-bg); color: var(--status-success-text); border: 1px solid var(--status-success-border); }
  td.fail .badge { background: var(--status-danger-bg); color: var(--status-danger-text); border: 1px solid var(--status-danger-border); }

  .steps { counter-reset: step; list-style: none; padding: 0; display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
  .steps li { counter-increment: step; background: var(--background); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; }
  .steps li::before { content: counter(step); display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--primary); color: var(--primary-foreground); font-family: var(--naig-font-heading); font-weight: 700; margin-bottom: 10px; }
  .steps h3 { font-size: 1.05rem; }

  footer { padding: 32px 0 48px; font-size: .9rem; color: var(--muted-foreground); }
  pre { background: var(--muted); border: 1px solid var(--border); border-radius: calc(var(--radius) - 4px); padding: 12px; overflow-x: auto; font-size: .85rem; }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<nav class="top" aria-label="Sections">
  <div class="wrap">
    <a class="brand" href="#top"><img src="assets/favicon.png" alt="" width="32" height="32">NAIG 2027 brand</a>
    <ul>
      <li><a href="#colours">Colours</a></li>
      <li><a href="#type">Fonts</a></li>
      <li><a href="#logo">Logo</a></li>
      <li><a href="#examples">Examples</a></li>
      <li><a href="#email">Email</a></li>
      <li><a href="#contrast">Readability</a></li>
      <li><a href="#change">Request a change</a></li>
    </ul>
  </div>
</nav>

<header class="hero" id="top">
  <div class="wrap">
    <div>
      <p class="kicker">North American Ismaili Games 2027</p>
      <h1>Our brand, in one place</h1>
      <p class="intro">The colours, fonts and logo used across the NAIG website, registration, the Volunteer Hub, the Support Hub and the Ops Hub. Change something here, and every one of them follows.</p>
      <div class="hero-actions">
        <a class="btn on-dark" href="#colours">See the colours</a>
        <a class="btn ghost-dark" href="${ISSUE_URL}">Request a change</a>
      </div>
    </div>
    <div class="mark"><img src="assets/favicon.png" alt="NAIG 2027 logo: a red maple leaf and a navy star around a torch"></div>
  </div>
</header>

<main id="main">

<section id="overview">
  <div class="wrap">
    <h2>What this is</h2>
    <p class="lead">One shared source for the NAIG look. The websites and apps read their colours, fonts and logo from here instead of keeping their own copies, so they stay consistent.</p>
    <div class="cards">
      <div class="card"><h3>Marketing owns</h3><p>The colours, the fonts, the corner rounding, the logo and the favicon.</p></div>
      <div class="card"><h3>Developers own</h3><p>Where each colour is used in the apps: which colour a button, a menu, an error or the dark mode gets.</p></div>
      <div class="card"><h3>Every change is reviewed</h3><p>A marketing owner and a developer both approve. Automatic checks make sure text stays readable.</p></div>
    </div>
    <p class="small muted" style="margin-top:16px">Version ${esc(resolved.version)}. Starting point: the public website (naismailigames.com) as of 28 November 2026.</p>
  </div>
</section>

<section id="colours">
  <div class="wrap">
    <h2>Colours</h2>
    <p class="lead">Click <strong>Copy</strong> to copy a hex code for design tools, slides or print briefs. For print, ask the printer to match the hex; we don't have official CMYK or Pantone values yet.</p>
    ${colourSections}
  </div>
</section>

<section id="type">
  <div class="wrap">
    <h2>Fonts</h2>
    <p class="lead">Both fonts are free from Google Fonts. Install them on your computer to use them in documents and slides.</p>
    <div class="type-specimen">
      <div class="card">
        <p class="muted small">Headings</p>
        <h3 style="font-size:1.6rem">${esc(heading)}</h3>
        <p class="big" style="font-family:var(--naig-font-heading);font-weight:700;letter-spacing:-0.035em">Aa</p>
        <p class="weights" style="font-family:var(--naig-font-heading)"><span style="font-weight:400">Regular</span><span style="font-weight:600">Semibold</span><span style="font-weight:700">Bold</span><span style="font-weight:800">Extra bold</span></p>
        <p><a href="https://fonts.google.com/specimen/${esc(heading.replace(/ /g, '+'))}">Get ${esc(heading)} from Google Fonts</a></p>
      </div>
      <div class="card">
        <p class="muted small">Body text and buttons</p>
        <h3 style="font-size:1.6rem;font-family:var(--naig-font-body)">${esc(body)}</h3>
        <p class="big" style="font-family:var(--naig-font-body);font-weight:600">Aa</p>
        <p class="weights"><span style="font-weight:300">Light</span><span style="font-weight:400">Regular</span><span style="font-weight:600">Semibold</span><span style="font-weight:800">Extra bold</span></p>
        <p><a href="https://fonts.google.com/specimen/${esc(body.replace(/ /g, '+'))}">Get ${esc(body)} from Google Fonts</a></p>
      </div>
    </div>
    <div class="card scale" style="margin-top:16px">
      <p class="muted small">How they look together</p>
      <p style="font-family:var(--naig-font-heading);font-size:clamp(1.8rem,4vw,2.6rem);font-weight:700;letter-spacing:-0.035em;line-height:1.15">Unity through sport</p>
      <p style="font-family:var(--naig-font-heading);font-size:1.4rem;font-weight:600">Registration is now open</p>
      <p style="font-size:1.05rem">Athletes from every region across Canada and the United States come together for a week of competition, friendship and service. Registration, volunteering and support all live online.</p>
      <p class="kicker" style="font-family:var(--naig-font-heading);font-weight:600;font-size:.75rem;letter-spacing:.22em;text-transform:uppercase;color:var(--secondary);margin:0">Small label text</p>
    </div>
  </div>
</section>

<section id="logo">
  <div class="wrap">
    <h2>Logo and favicon</h2>
    <p class="lead">Right-click and save, or use the download links. Use these files rather than copies from old emails or screenshots.</p>
    <div class="logos">
      <div class="logo-tile"><div class="art"><img src="assets/logo-mark.png" alt="NAIG logo mark on white"></div><div class="meta"><strong>Logo mark</strong><p class="small muted">PNG, 1920 x 1080, white background</p><a class="btn outline" href="assets/logo-mark.png" download="naig-2027-logo-mark.png">Download PNG</a></div></div>
      <div class="logo-tile"><div class="art navy"><img src="assets/favicon.png" alt="NAIG logo mark on navy, inside a white tile"></div><div class="meta"><strong>Square mark</strong><p class="small muted">PNG, 512 x 512. For app icons, social avatars and favicons</p><a class="btn outline" href="assets/favicon.png" download="naig-2027-mark-512.png">Download PNG</a></div></div>
      <div class="logo-tile"><div class="art"><img src="assets/favicon.ico" alt="Browser tab icon" style="width:64px;height:64px;image-rendering:pixelated"></div><div class="meta"><strong>Browser icon</strong><p class="small muted">ICO with 16 and 32 pixel sizes, for website tabs</p><a class="btn outline" href="assets/favicon.ico" download="naig-2027-favicon.ico">Download ICO</a></div></div>
    </div>
    <div class="dodont">
      <div class="card"><h3>Do</h3><ul><li>Leave space around the mark, at least a quarter of its width.</li><li>Put it on white or a light background, or inside a white tile on navy.</li><li>Keep it at least 32 pixels tall on screen.</li></ul></div>
      <div class="card"><h3>Don't</h3><ul><li>Change its colours, stretch it or rotate it.</li><li>Place it directly on a busy photo or on red.</li><li>Redraw it or add effects such as shadows or outlines.</li></ul></div>
    </div>
    <p class="small muted" style="margin-top:12px">A vector (SVG) logo and a full wordmark lockup are not in the kit yet. Marketing can add them with a change request.</p>
  </div>
</section>

<section id="examples">
  <div class="wrap">
    <h2>How it looks in the apps</h2>
    <p class="lead">These examples use the same settings as the real apps, in light and dark mode.</p>
    <div class="themes">
      ${panel('Light mode', '')}
      ${panel('Dark mode', 'dark')}
    </div>
  </div>
</section>

<section id="email">
  <div class="wrap">
    <h2>Email</h2>
    <p class="lead">Emails can't load our styles, so the apps copy the same colours into their email templates. Here is a sign-in email as people receive it.</p>
    ${sampleEmail(email)}
  </div>
</section>

<section id="contrast">
  <div class="wrap">
    <h2>Can people read it?</h2>
    <p class="lead">Every colour pairing is measured against the international accessibility standard (WCAG 2.2, level AA). Text needs a contrast of at least 4.5 to 1 with its background. Focus outlines and chart lines need 3 to 1. A change that fails cannot be merged.</p>
    <div class="summary ${failing.length ? 'bad' : 'ok'}" role="status"><strong>${failing.length ? `${failing.length} check${failing.length === 1 ? '' : 's'} fail.` : `All ${gating.length} checks pass.`}</strong> <span>${failing.length ? 'The rows marked Fail need a different colour before this version can ship.' : 'Everything on this page is readable in light and dark mode.'}</span></div>
    <div class="table-scroll"><table>
      <thead><tr><th scope="col">Where</th><th scope="col">Needs</th><th scope="col">Light mode</th><th scope="col">Dark mode</th></tr></thead>
      <tbody>
      ${contrastRows}
      </tbody>
    </table></div>
  </div>
</section>

<section id="change">
  <div class="wrap">
    <h2>Request a change</h2>
    <p class="lead">You don't need to edit any files. Fill in a short form and a developer prepares the change for you to approve.</p>
    <ol class="steps">
      <li><h3>Fill in the form</h3><p>Say what to change, the current and new value (a hex code, a font name or an image), and why.</p><a class="btn secondary" href="${ISSUE_URL}">Open the form</a></li>
      <li><h3>Check the preview</h3><p>A developer opens a pull request with the change. It links to a preview of this page, plus the readability results.</p></li>
      <li><h3>Approve</h3><p>A marketing owner and a developer approve the pull request on GitHub. If the readability checks fail, we pick a nearby shade together.</p></li>
      <li><h3>It goes live</h3><p>After merging, this site updates within minutes. The websites and apps pick up the new version in their next update.</p></li>
    </ol>
    <p class="small muted">Need help, or not sure what to ask for? Open the form anyway and describe what you want; a developer will follow up. Full guide: <a href="${REPO}/blob/main/BRAND.md">BRAND.md</a>.</p>
  </div>
</section>

<section id="developers">
  <div class="wrap">
    <h2>For developers</h2>
    <p>Install by git tag (no npm registry), then import the CSS and email constants. Details in the <a href="${REPO}#readme">README</a>.</p>
    <pre><code>"@akysbusa/naig-brand": "github:AKYSBUSA/naig-brand#v${esc(resolved.version)}"

@import "@akysbusa/naig-brand/fonts.css";
@import "tailwindcss";
@import "@akysbusa/naig-brand/tokens.css";
@import "@akysbusa/naig-brand/theme.css";</code></pre>
  </div>
</section>

</main>

<footer>
  <div class="wrap">
    <p>NAIG 2027 brand, version ${esc(resolved.version)}. Source: <a href="${REPO}">AKYSBUSA/naig-brand</a>. Status colours use values from Radix Colors (MIT); chart colours are NAIG navy, red, sand and slate.</p>
  </div>
</footer>

<script>
  (function () {
    document.querySelectorAll('.copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var text = b.getAttribute('data-copy');
        var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
      });
    });
  })();
</script>
</body>
</html>
`;
}

function panel(label, cls) {
  const alert = (kind, title, text) =>
    `<div class="alert" style="background:var(--status-${kind}-bg);color:var(--status-${kind}-text);border-color:var(--status-${kind}-border)"><strong>${title}</strong>${text}</div>`;
  const pill = (kind, text) => `<span class="pill" style="background:var(--status-${kind}-bg);color:var(--status-${kind}-text);border-color:var(--status-${kind}-border)">${text}</span>`;
  return `<div class="panel ${cls}">
        <h3>${label}</h3>
        <div class="card">
          <h3>Athlete registration</h3>
          <p class="muted">Pick your sports and confirm your details.</p>
          <div class="row"><button type="button" class="btn primary">Continue</button><button type="button" class="btn secondary">Register now</button><button type="button" class="btn outline">Save draft</button></div>
        </div>
        <div class="card">
          <label class="field" for="email-${cls || 'light'}">Email address</label>
          <input class="field" id="email-${cls || 'light'}" value="name@example.com">
          <p class="hint">We'll send your confirmation here.</p>
          <p class="err">This email is already registered.</p>
        </div>
        ${alert('success', 'Payment received', 'Your registration is confirmed.')}
        ${alert('warning', 'Awaiting approval', 'Your regional lead will review this within 3 days.')}
        ${alert('info', 'Schedules published', 'Check your sport page for times.')}
        <p class="row" style="margin:12px 0">${pill('success', 'Confirmed')}${pill('warning', 'Pending')}${pill('danger', 'Rejected')}${pill('info', 'In review')}${pill('neutral', 'Draft')}</p>
        <div class="side">
          <nav aria-label="Example sidebar"><div class="active">Dashboard</div><div class="hover">Registrations</div><div>Volunteers</div><div>Support</div></nav>
          <div class="content"><strong>Sign-ups this week</strong><div class="bars" aria-hidden="true"><span style="height:45%;background:var(--chart-1)"></span><span style="height:70%;background:var(--chart-1)"></span><span style="height:55%;background:var(--chart-2)"></span><span style="height:90%;background:var(--chart-1)"></span><span style="height:65%;background:var(--chart-3)"></span></div></div>
        </div>
        <p style="margin:12px 0 0"><button type="button" class="btn destructive">Delete team</button></p>
      </div>`;
}

function sampleEmail(e) {
  const f = e.fonts;
  return `<div class="email-frame">
      <div class="chrome"><strong>NAIG Ops Hub</strong> &lt;no-reply&gt; &middot; Your sign-in code</div>
      <div style="background:${e.bg};padding:24px 12px;font-family:${esc(f.body)};color:${e.ink}">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:${e.card};border-radius:12px;border-collapse:separate;min-width:0">
          <tr><td style="background:${e.navyDark};border-radius:12px 12px 0 0;padding:20px 28px;border:0">
            <div style="font-family:${esc(f.heading)};font-size:22px;font-weight:800;line-height:1.1"><span style="color:${e.white}">NAIG</span><span style="color:${e.redOnNavy}">&nbsp;2027</span></div>
            <div style="margin-top:4px;font-size:12px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;color:${e.onNavy}">NAIG Ops Hub</div>
          </td></tr>
          <tr><td style="padding:24px 28px 28px;border:0">
            <div style="font-family:${esc(f.heading)};font-size:22px;font-weight:700;color:${e.navy};margin-bottom:10px">Your sign-in code</div>
            <div style="font-size:15px;line-height:22px">Use this code to sign in to NAIG Ops Hub.</div>
            <div style="text-align:center;padding:22px 0"><span style="display:inline-block;font-size:30px;font-weight:700;letter-spacing:8px;font-family:'Courier New',monospace;background:${e.bg};color:${e.navy};border:1px solid ${e.hairline};border-radius:8px;padding:12px 20px">482913</span></div>
            <div style="font-size:13px;line-height:20px;color:${e.muted}">The code expires in 10 minutes. If you did not request it, you can ignore this email.</div>
          </td></tr>
        </table>
      </div>
    </div>`;
}
