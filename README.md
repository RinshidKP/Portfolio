# Rinshid — static SEO-fixed production candidate

Six pages: Home, Story, Interests, Projects, Expertise, Connect. Plain HTML, CSS and JavaScript.

Run locally: `python -m http.server 8000` from this directory; then open `http://localhost:8000/`.

## Changes vs previous production candidate
- Corrected the canonical, Open Graph, schema WebPage URLs, and sitemap URLs across all pages.
- Added a landscape 1200×630 actual-photo social preview, OG dimensions/type/alt, and Twitter image alt.
- Fixed misleading Instagram mention and unpublished editorial note on Projects.
- Added accessible skip links, mobile menu semantics, keyboard Escape support, and ARIA filter states.
- Added static readable interest detail when JavaScript is disabled.
- Added optional `_redirects` rules for Cloudflare Pages / Netlify to normalize trailing slashes.
- Retained public-project focus, award images and the existing design. Unreleased ORION remains excluded.

**Do not deploy without reading DEPLOYMENT-CHECKLIST.md.** This folder is a candidate, not a live release.
