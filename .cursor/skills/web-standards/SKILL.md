---
name: web-standards
description: >-
  Keeps whoisben.dev HTML, CSS, and JavaScript aligned with current practice
  and the site's existing design. Use when editing index.html, styles.css,
  script.js, the README, the Under the Hood section, or any page markup,
  style, or client script.
---

# Page conventions

This is a static résumé page. Change only what was asked, and keep the visible design unless the user asks to change it.

## HTML

- One `h1`. Sections use `h2`. Skill groups, company names, and schools use `h3`. Experience groups use `h4`. Role titles stay in a `span` or `p.job-title`.
- Keep the skip link, `main`, `header`, `nav`, and `footer`.
- External links use `target="_blank"` and `rel="noopener noreferrer"`, plus a visually hidden "(opens in a new tab)".
- The contact list stays inside `address`. `address` stays `display: contents` so the chips still sit at the bottom of the intro on wide screens.
- No inline event handlers. The portrait error handler stays in `script.js`.
- Portrait: `width`, `height`, `decoding="async"`, and `fetchpriority="high"`. Logos: `decoding="async"` and `loading="lazy"`. Company marks keep an empty `alt` because the name is in the heading beside them.
- `favicon.png` stays at the repository root. The portrait stays in `images/portraits/`. Logos stay in `images/logos/`.

## CSS and JavaScript

- `script.js` stays `type="module"`. Pure TalkToBen URL helpers live in `talktoben-links.js` (JSDoc on exports) and are imported by `script.js`.
- Unit-test helpers with Node’s built-in runner: `node --test --experimental-test-coverage --test-coverage-include=talktoben-links.js --test-coverage-lines=100 --test-coverage-functions=100 --test-coverage-branches=100 talktoben-links.test.js`. Deploy CI runs the same gate. Do not publish `*.test.js` to S3.
- Published site paths are listed in `website-inventory.txt` (deploy verifies them; stale S3 cleanup uses the same list).
- Light mode is `html[data-theme="light"]`. Dark mode is the absence of that attribute. The head script prefers `?theme=light|dark`, else `whoisben-theme`, before paint.
- Theme control is a single sun/moon toggle (`#theme-toggle`): sun in dark mode, moon in light mode (same pattern as talktoben.ai).
- `?theme=light|dark` sets the page theme on load (TalkToBen’s whoisben.dev chip passes it). `?backend=go|python` selects which TalkToBen API the Ask Ben embed / Open full site use (default Go). `?frontend=next` (the default) embeds `https://talktoben.ai`. `?frontend=angular` embeds `https://angular.talktoben.ai`. `?frontend=http://localhost:<port>` or `http://127.0.0.1:<port>` embeds that local app. Unknown names stay on Next.js. Forward `theme` and `for` onto TalkToBen. Do not put `frontend` on the iframe query.
- Keep `:focus-visible` outlines and the reduced-motion override for smooth scrolling.
- Light dividers use `#d3dae0`. Dark hairlines use `#262b31` (`--rule-seen`). The header background stays opaque `var(--bg)`.
- Under 760px the header is `position: static`, navigation is the menu button, and the action links are one full-width stack. Dark-mode downloads in that layout use the contact-chip colors.
- Print stays a light document and hides the menu, theme toggle, and downloads.

## Docs

Update these in the same change when the facts they state change. Follow `portfolio-docs` for the cross-repo map.

- `README.md` lists `talktoben-links.js`, its test, `website-inventory.txt`, and both workflows. Deploy checks the inventory, parses both scripts, and runs the URL tests at full coverage. Markdown and `.cursor/` pushes skip the deploy. The upload does not use `--delete`. Stale objects go through **Cleanup stale S3 objects** (`delete-stale`, compared to `website-inventory.txt`).
- `index.html` `#under-the-hood` matches that pipeline. The TalkToBen sentence says the floating button embeds TalkToBen and uses this page’s color mode. `?theme=`, `?for=`, `?backend=`, and `?frontend=` stay in the README, not on the résumé page. Name a review tool only when it is actually reviewing pull requests.

## Do not add back

Header logo or wordmark, mint or teal, a generated PDF or Word file, the eyes page, or inline handlers on the portrait.
