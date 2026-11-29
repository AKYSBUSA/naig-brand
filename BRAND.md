# NAIG brand: guide for marketing

This repository holds the NAIG 2027 brand used by every NAIG website and app: the colours, the fonts, the corner rounding, the logo and the favicon. When a change here is approved, each app picks it up in its next update. Nobody has to copy colours between apps by hand.

The starting point is the public website (naismailigames.com) as it looked on 28 November 2026.

## What marketing owns

| What | Where | Notes |
| --- | --- | --- |
| Brand colours | `tokens/brand.tokens.json`, the `color` section | Navy, red, sand and their light and dark shades, text colours, background and borders |
| Fonts | `tokens/brand.tokens.json`, the `font` section | Headings (Sora) and body text (Manrope), from Google Fonts |
| Corner rounding | `tokens/brand.tokens.json`, `radius` | 1rem (16px) on cards, buttons and inputs |
| Logo and favicon | `assets/` | `logo-mark.png`, `favicon.png`, `favicon.ico` |
| This guide | `BRAND.md` | |

### Current colours

| Name | Hex | Used for |
| --- | --- | --- |
| navy | `#0A3161` | Main brand colour: buttons, links, headings |
| navy-light | `#1A5193` | Gradients, charts |
| navy-dark | `#051E3D` | Email headers, deep backgrounds |
| red | `#D80621` | Accent and call-to-action buttons |
| red-light | `#EE2B45` | Gradients, the "2027" wordmark |
| red-dark | `#9D071B` | Gradients, pressed buttons |
| sand | `#F2E6D2` | Warm panels and highlights |
| sand-light | `#F8F2E7` | Text on navy |
| ink | `#1B2637` | Body text |
| slate | `#414F62` | Secondary text |
| paper | `#FBFAF9` | Page background |
| stone-100 | `#F2F0EE` | Quiet panels, hover backgrounds |
| stone-200 | `#E6E3E0` | Borders and dividers |
| white | `#FFFFFF` | Cards, text on navy or red |

## What developers own

Developers decide **where** each brand colour is used in the apps: which colour a button, a menu hover, an error message or the dark theme gets. That lives in `tokens/semantic.tokens.json` and `tokens/semantic.dark.tokens.json`. If you want a colour used somewhere new (for example "make the sidebar sand"), open an issue or say so in your pull request and a developer will make that part of the change.

## How to propose a change

You need a GitHub account with access to the AKYSBUSA organisation. You don't need to install anything.

1. Open `tokens/brand.tokens.json` on github.com and click the pencil icon (**Edit this file**).
2. Find the colour by its name, for example `"red"`, and change its `"hex"` value, for example `"#D80621"` to `"#C8102E"`. Change only the `hex`. Keep the quotes and the `#`.
3. Click **Commit changes**, choose **Create a new branch**, and give it a name like `brand/new-red`. Click **Propose changes**, then **Create pull request**. Say what changed and why.
4. The checks run on the pull request within a few minutes:
   - The preview and the contrast results use your new hex straight away.
   - A last step, **hex sync**, will fail and say the colour's `components` don't match the new hex. That is expected: `components` is the same colour written as numbers, which design tools read. A developer runs one command (`npm run sync-hex`) to fix it, or you can copy the numbers the check prints into the `components` line just above the `hex`.
   - The **contrast** check makes sure text stays readable (WCAG AA) on every background in light and dark mode. If your colour makes text too hard to read, the check fails and lists where. Pick a darker or lighter shade, or ask a developer.
   - The **preview**: on the pull request, open **Checks**, then the run, then download **brand-preview**. Unzip it and open `dist/preview.html` in a browser to see the colours, fonts, buttons and the light and dark themes.
5. A marketing owner and a developer approve. Once merged, a developer publishes a new version and each app gets an update pull request.

To replace the logo or favicon, use **Add file > Upload files** in the `assets/` folder with the same file name, then follow steps 3 to 5. Keep the favicon square (512 x 512 pixels).

To change a font, replace the first name in the list (for example `"Sora"`) with another Google Fonts family name, spelled exactly as on fonts.google.com. Mention it in the pull request: a developer checks that the font has the weights the apps use.

## What happens after a change is merged

- A developer publishes a new version of `@akysbusa/naig-brand`.
- Each app (Registration, Volunteer Hub, Support Hub, Ops Hub, the public site) gets an automatic update pull request. Its own tests run, and a developer merges it.
- Emails pick up the new colours when their app updates.

Things outside this package still need a person: printed material, social media templates, and any colour that an app hard-codes instead of using these tokens (developers are removing those over time).

## Rules of thumb

- Text must stay readable. The contrast check enforces this; it's not a matter of taste.
- Avoid red for anything that isn't a call to action. Red is also the error colour.
- Don't change a colour's name in the file. Apps refer to names; ask a developer if a name is wrong.
