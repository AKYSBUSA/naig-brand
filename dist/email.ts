// @akysbusa/naig-brand: email colour constants. Generated; do not edit.
// Hex only: email clients and Supabase auth templates cannot use CSS variables.
export const EMAIL_BRAND = {
  "blue": "#0a3161",
  "blueDark": "#051e3d",
  "red": "#d80621",
  "redLight": "#ee2b45",
  "ink": "#1b2637",
  "muted": "#414f62",
  "hairline": "#e6e3e0",
  "bg": "#f2f0ee",
  "paper": "#fbfaf9",
  "navy": "#0a3161",
  "navyDark": "#051e3d",
  "navyLight": "#1a5193",
  "redDark": "#9d071b",
  "sand": "#f2e6d2",
  "white": "#ffffff",
  "card": "#ffffff",
  "onNavy": "#f8f2e7",
  "redOnNavy": "#f797a4",
  "dark": {
    "bg": "#0a131f",
    "card": "#111d2c",
    "text": "#f8f2e7",
    "heading": "#ffffff",
    "muted": "#a9b6c6",
    "tile": "#1e2c3e",
    "rule": "#273649",
    "accent": "#7bb2f4",
    "eyebrow": "#f797a4",
    "bar": "#7bb2f4",
    "barAlt": "#ee2b45"
  },
  "fonts": {
    "heading": "'Sora', 'Segoe UI', Arial, sans-serif",
    "body": "'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
    "googleFontsUrl": "https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Manrope:wght@300;400;500;600;700;800&display=swap"
  }
} as const;

export type EmailBrand = typeof EMAIL_BRAND;
