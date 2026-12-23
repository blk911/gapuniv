# GAP University

A thin static one-pager for [gapuniv.com](https://gapuniv.com). No framework and no build step: `index.html`, `styles.css`, `form.js`, and SVG assets.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

## Deploy on Vercel

This repo is plain static files. Point the Vercel project at the repository root. No install or build command is required.

## Signup form

Edit the constant at the top of `form.js`:

```javascript
const FORM_ENDPOINT = ''; // e.g. 'https://formspree.io/f/xxxxxxxx'
```

When `FORM_ENDPOINT` is set, the modal POSTs name, email, phone, location, and note. When it is empty, submit opens a pre-filled `mailto:hello@gapuniversity.com` so nothing is silently dropped.

## Files

```
index.html              Page markup and all 8 curriculum stages
styles.css              Spring collegiate layout
form.js                 Stage explorer, modal, and form handling
favicon.svg             Shield favicon
assets/gap-shield.svg   Collegiate shield used in the hero lockup
vercel.json             Static hosting defaults
```

Print leftovers from the earlier marketing site (`print/`, QR scripts) are unused by this page.

© 2026 GAP University
