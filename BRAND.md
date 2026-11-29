# NAIG brand: guide for marketing

This repository is the single home of the NAIG 2027 brand: the colours, the fonts, the corner rounding, the logo and the favicon. The NAIG website, Registration, the Volunteer Hub, the Support Hub and the Ops Hub all take their look from here. When a change is approved, each of them picks it up in its next update. Nobody copies colours between apps by hand.

The starting point is the public website (naismailigames.com) as it looked on 28 November 2026.

You never need to edit files or install anything. There are three things you do:

## 1. View the brand

Open the brand site: **https://akysbusa.github.io/naig-brand/**

It shows, in plain language:

- every colour with its hex code (and a Copy button), RGB values and what it's for
- the two fonts, with links to download them from Google Fonts
- the logo and favicon, with download buttons and do's and don'ts
- how buttons, cards, alerts, forms and the sidebar look in the apps, in light and dark mode
- a sample email
- the readability (contrast) results for every colour pairing
- how to request a change

The site updates automatically a few minutes after every approved change.

## 2. Request a change

Use the form: **https://github.com/AKYSBUSA/naig-brand/issues/new?template=brand-change.yml**

You need a free GitHub account. The form asks:

- what you want to change (a colour, a font, the logo, ...) and which one
- the current value (copy it from the brand site)
- the new value: a hex code such as `#C8102E`, a Google Fonts name, or an attached image or logo file
- why, and how urgent it is

A developer replies on the request, asks any questions, and prepares the change as a **pull request** (a proposed change waiting for approval).

## 3. Approve the change

You'll get a GitHub notification when the pull request is ready. On the pull request:

1. Look at the **preview**. The pull request includes screenshots or a link to a preview of the brand site with the change applied.
2. Check the **readability** result. Automatic checks make sure text stays readable (WCAG AA) on every background in light and dark mode. If a colour fails, the developer suggests the nearest shade that passes; a failing change can't be merged.
3. If it looks right, click **Files changed**, then **Review changes**, choose **Approve**, and submit. If not, choose **Request changes** and say what's wrong.

Every brand change needs **two approvals: a marketing owner and a developer**. After both approve, the developer merges it and releases a new version. The brand site updates within minutes; each app updates when its developers bump to the new version.

## Who owns what

| Marketing owns | Developers own |
| --- | --- |
| The named colours, fonts, corner rounding (`tokens/brand.tokens.json`) | Where each colour is used in the apps: buttons, menus, errors, dark mode (`tokens/semantic*.tokens.json`) |
| The logo and favicon (`assets/`) | The build, the checks and the brand site's layout |
| This guide (`BRAND.md`) | Releasing new versions and updating the apps |

If you want a colour used somewhere new ("make the sidebar sand"), ask for it in the form; that part is a developer change, but you'll still approve how it looks.

## Rules of thumb

- Text must stay readable. The readability check enforces this; it's not a matter of taste.
- Use red for the one action you most want people to take. Red is also the error colour, so too much red makes pages look broken.
- Don't rename colours. The apps refer to them by name; if a name is wrong, ask a developer.
- For print, give the printer the hex code. There are no official CMYK or Pantone values yet; if you have them, request a change to add them.

## Changing a value yourself (optional)

If you are comfortable with GitHub, you can edit `tokens/brand.tokens.json` in the browser (pencil icon), change a colour's `"hex"` value only, and propose the change as a pull request. A developer completes the technical steps (rebuilding the generated files) before it can merge.
