// @akysbusa/naig-brand: Tailwind v3 preset. Generated; do not edit.
// Pair with tokens-v3.css, which defines the variables as bare HSL triplets.
/** @type {import('tailwindcss').Config} */
module.exports = {
  "darkMode": [
    "class"
  ],
  "theme": {
    "extend": {
      "colors": {
        "border": "hsl(var(--border))",
        "input": "hsl(var(--input))",
        "ring": "hsl(var(--ring))",
        "background": "hsl(var(--background))",
        "foreground": "hsl(var(--foreground))",
        "primary": {
          "DEFAULT": "hsl(var(--primary))",
          "foreground": "hsl(var(--primary-foreground))"
        },
        "secondary": {
          "DEFAULT": "hsl(var(--secondary))",
          "foreground": "hsl(var(--secondary-foreground))"
        },
        "destructive": {
          "DEFAULT": "hsl(var(--destructive))",
          "foreground": "hsl(var(--destructive-foreground))"
        },
        "muted": {
          "DEFAULT": "hsl(var(--muted))",
          "foreground": "hsl(var(--muted-foreground))"
        },
        "accent": {
          "DEFAULT": "hsl(var(--accent))",
          "foreground": "hsl(var(--accent-foreground))"
        },
        "popover": {
          "DEFAULT": "hsl(var(--popover))",
          "foreground": "hsl(var(--popover-foreground))"
        },
        "card": {
          "DEFAULT": "hsl(var(--card))",
          "foreground": "hsl(var(--card-foreground))"
        },
        "sidebar": {
          "DEFAULT": "hsl(var(--sidebar-background))",
          "foreground": "hsl(var(--sidebar-foreground))",
          "primary": "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          "accent": "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          "border": "hsl(var(--sidebar-border))",
          "ring": "hsl(var(--sidebar-ring))"
        },
        "naig": {
          "blue": "hsl(var(--naig-blue))",
          "blue-light": "hsl(var(--naig-blue-light))",
          "blue-dark": "hsl(var(--naig-blue-dark))",
          "red": "hsl(var(--naig-red))",
          "red-light": "hsl(var(--naig-red-light))",
          "red-dark": "hsl(var(--naig-red-dark))",
          "red-onprimary": "hsl(var(--naig-red-onprimary))",
          "sand": "hsl(var(--naig-sand))"
        },
        "chart": {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))"
        },
        "status": {
          "neutral": {
            "bg": "hsl(var(--status-neutral-bg))",
            "border": "hsl(var(--status-neutral-border))",
            "text": "hsl(var(--status-neutral-text))"
          },
          "info": {
            "bg": "hsl(var(--status-info-bg))",
            "border": "hsl(var(--status-info-border))",
            "text": "hsl(var(--status-info-text))"
          },
          "warning": {
            "bg": "hsl(var(--status-warning-bg))",
            "border": "hsl(var(--status-warning-border))",
            "text": "hsl(var(--status-warning-text))"
          },
          "success": {
            "bg": "hsl(var(--status-success-bg))",
            "border": "hsl(var(--status-success-border))",
            "text": "hsl(var(--status-success-text))"
          },
          "danger": {
            "bg": "hsl(var(--status-danger-bg))",
            "border": "hsl(var(--status-danger-border))",
            "text": "hsl(var(--status-danger-text))"
          }
        }
      },
      "fontFamily": {
        "heading": [
          "Sora",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "body": [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "sans": [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "display": [
          "Sora",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ]
      },
      "borderRadius": {
        "lg": "var(--radius)",
        "md": "calc(var(--radius) - 2px)",
        "sm": "calc(var(--radius) - 4px)"
      },
      "transitionTimingFunction": {
        "brand": "var(--ease-brand)"
      }
    }
  }
};
