// DEVELOPER-OWNED. Which colour pairs must meet WCAG 2.x contrast, in both themes.
//
// level "text": 4.5:1 (WCAG 1.4.3, normal-size text)
// level "ui":   3:1   (WCAG 1.4.11, focus rings, chart lines and other non-text indicators)
// level "info": reported but never fails the build (shadcn hairline borders are decorative)
//
// Translucent colours are composited over `over` (default: the pair's background, then the
// theme background) before measuring.
export const LEVELS = { text: 4.5, ui: 3, info: 0 };

const text = (fg, bg, note) => ({ fg, bg, level: 'text', note });
const ui = (fg, bg, note) => ({ fg, bg, level: 'ui', note });
const info = (fg, bg, note) => ({ fg, bg, level: 'info', note });

export const PAIRS = [
  text('foreground', 'background', 'Body text on the page'),
  text('card-foreground', 'card', 'Text on cards'),
  text('popover-foreground', 'popover', 'Text in menus and popovers'),
  text('primary-foreground', 'primary', 'Label on primary buttons'),
  text('primary', 'background', 'Links and primary text on the page'),
  text('primary', 'card', 'Links and primary text on cards'),
  text('secondary-foreground', 'secondary', 'Label on red buttons'),
  text('muted-foreground', 'background', 'Secondary text on the page'),
  text('muted-foreground', 'card', 'Secondary text on cards'),
  text('muted-foreground', 'muted', 'Secondary text on muted panels'),
  text('accent-foreground', 'accent', 'Hovered menu item'),
  text('destructive-foreground', 'destructive', 'Label on destructive buttons'),
  text('destructive', 'background', 'Error text on the page'),
  text('destructive', 'card', 'Error text on cards'),
  text('sidebar-foreground', 'sidebar', 'Sidebar text'),
  text('sidebar-accent-foreground', 'sidebar-accent', 'Hovered sidebar item'),
  text('sidebar-primary-foreground', 'sidebar-primary', 'Active sidebar item'),
  text('naig-red-onprimary', 'naig-blue', 'Red accent text on navy bands'),
  text('status-neutral-text', 'status-neutral-bg', 'Neutral status pill'),
  text('status-info-text', 'status-info-bg', 'Info status pill'),
  text('status-warning-text', 'status-warning-bg', 'Warning status pill'),
  text('status-success-text', 'status-success-bg', 'Success status pill'),
  text('status-danger-text', 'status-danger-bg', 'Danger status pill'),
  ui('ring', 'background', 'Focus ring on the page'),
  ui('ring', 'card', 'Focus ring on cards'),
  ui('ring', 'muted', 'Focus ring on muted panels'),
  ui('sidebar-ring', 'sidebar', 'Focus ring in the sidebar'),
  ui('sidebar-ring', 'sidebar-accent', 'Focus ring on a hovered sidebar item'),
  ui('chart-line-3', 'card', 'Third chart line on cards'),
  info('input', 'background', 'Input border (decorative hairline in shadcn)'),
];
