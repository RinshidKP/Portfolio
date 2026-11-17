# Rinshid K P — Personal Website

A personal, responsive one-page portfolio: cinematic dark/cyan art direction, real photos, approachable introduction, skills, and social links. No project gallery or private work details.

## Preview

From this directory, run `python -m http.server 8000`, then visit http://localhost:8000.

All styling and behavior live in `index.html`. Optimized images are in `assets/`. There are no build tools or framework dependencies. Fonts are fetched from Google Fonts when available, with system fallbacks.

## Customize Instagram

Your Instagram username was not verified, so the site deliberately leaves all three Instagram appearances (hero, desktop icons, and contact) unlinked. After you supply the correct username, run:

```sh
pip install beautifulsoup4
python configure_socials.py YOUR_INSTAGRAM_USERNAME
```

## Connect a domain and configure SEO

The portfolio is configured for `https://rinshid.dev/`. Deploy the site files and the `assets/` directory to your static host, then connect the domain and enable HTTPS. If the public domain changes, run:

```sh
pip install beautifulsoup4
python configure_seo.py https://YOUR-DOMAIN
```

This configures the canonical URL and Open Graph URL, writes `sitemap.xml`, and updates `robots.txt`. Deploy the resulting directory to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel, etc.). Then verify it in Google Search Console and Bing Webmaster Tools, submit the sitemap, and link it from your LinkedIn/GitHub profiles. No website can guarantee #1 ranking.

## Public information

Uses Rinshid's name, city, role, employer, skills and social profiles from his supplied CV. The design uses his supplied portrait art (derived from a user-supplied photograph) and one supplied outdoor photograph. No private code, proprietary architecture, or personal phone number is included.

## Artwork and standalone preview

The hero uses the cinematic blue-and-black portrait. The hero image is cropped specifically to avoid baked-in text or non-functional buttons. The standalone poster section has been removed. Images are embedded in `index.html`, so the direct HTML preview works without loading sibling image files. Source images remain in `assets/`, including `cinematic-artwork-original.png` at original resolution. Instagram is intentionally a visible, unlinked placeholder in the hero and contact section until the correct handle is provided. Running configure_socials.py converts all three placeholders to working links. The contact section has two real actions: LinkedIn opens the confirmed profile, and email uses `mailto:rinshid26@gmail.com` (it opens the visitor’s mail app; it does not silently send or forward messages).
