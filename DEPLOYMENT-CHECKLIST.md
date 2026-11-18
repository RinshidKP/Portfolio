# Deployment and verification checklist — Rinshid

This package fixes site-file issues, but is NOT deployed. Take a backup of the existing site first.

## Preflight
- Confirm company-work descriptions are approved for public use.
- Verify repo links, email address, and social profiles in a normal browser.
- Serve the entire folder as the root of `https://rinshid.dev/` (not as a subfolder).
- `index.html` should resolve to `/`; directory indexes to `/story/`, `/interests/`, `/projects/`, `/expertise/`, `/connect/`.
- If hosting on Cloudflare Pages or Netlify, `_redirects` provides slashless-to-slashed URLs. On other hosts configure equivalent 301 rules; the file alone may do nothing.
- Ensure `http://rinshid.dev/` and `https://www.rinshid.dev/` redirect to `https://rinshid.dev/` with a single permanent redirect chain. Configure DNS/hosting/SSL at the provider.

## After deploying
1. Inspect the generated source and confirm exact canonical/OG URL per page, without `//` after page slug.
2. Confirm HTTP 200 for canonical pages, `robots.txt`, `sitemap.xml` and `/assets/rinshid-social-1200x630.jpg`.
3. Confirm 301 from slashless routes and alternate hosts; non-existent URLs should return true HTTP 404.
4. Validate JSON-LD in Google Rich Results Test, check social-preview cards in real apps and use Search Console URL Inspection.
5. Submit `https://rinshid.dev/sitemap.xml` and inspect canonical URLs.
6. Run PageSpeed Insights / Lighthouse in mobile and desktop, and spot-check 320px/375px/768px/1440px widths with keyboard.
7. Monitor the exact query `rinshid` for clicks, impressions and average position in Search Console. Ranking is not guaranteed.

## Useful commands
```bash
curl -I https://rinshid.dev/
curl -I https://rinshid.dev/story/
curl -I https://rinshid.dev/story
curl -I https://rinshid.dev/sitemap.xml
curl -I https://rinshid.dev/assets/rinshid-social-1200x630.jpg
curl -I https://www.rinshid.dev/
curl -I http://rinshid.dev/
```

## Important boundaries
- Original live site unchanged; do not delete Search Console / DNS verification records.
- `robots.txt` permits indexing; do not put this version on public staging without authentication or noindex.
- No ORION release is advertised. No unverified Instagram profile is linked.
- The preview is cropped from the real supplied portrait, not a generated face.
