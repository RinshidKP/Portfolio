#!/usr/bin/env python3
"""Set your real domain for canonical, Open Graph, structured data and sitemap.

Usage: python configure_seo.py https://your-real-domain.com
Run this after purchasing/connecting the domain, before deployment.
"""
import json
import sys
from pathlib import Path
from urllib.parse import urlparse
from xml.sax.saxutils import escape
from bs4 import BeautifulSoup

if len(sys.argv) != 2:
    raise SystemExit("Usage: python configure_seo.py https://your-real-domain.com")
url=sys.argv[1].strip().rstrip('/')+'/'
parsed=urlparse(url)
if parsed.scheme != 'https' or not parsed.netloc or '.' not in parsed.netloc or parsed.username or parsed.password or parsed.query or parsed.fragment or parsed.path != '/':
    raise SystemExit("Supply a real HTTPS root domain such as https://example.dev")

root=Path(__file__).parent
p=root/'index.html'
s=BeautifulSoup(p.read_text(encoding='utf-8'),'html.parser')
for item in list(s.head.find_all('link',rel='canonical')):
    item.decompose()
for item in list(s.head.find_all('meta',attrs={'property':'og:url'})):
    item.decompose()
canonical=s.new_tag('link',rel='canonical',href=url)
s.head.append(canonical)
og=s.new_tag('meta');og['property']='og:url';og['content']=url;s.head.append(og)
for name in ('og:image',):
    for old in s.head.find_all('meta',attrs={'property':name}): old.decompose()
image=s.new_tag('meta');image['property']='og:image';image['content']=url+'assets/social-preview.webp';s.head.append(image)
for old in s.head.find_all('meta',attrs={'name':'twitter:image'}): old.decompose()
timage=s.new_tag('meta');timage['name']='twitter:image';timage['content']=url+'assets/social-preview.webp';s.head.append(timage)
schema=s.find('script',id='person-schema')
if schema:
    obj=json.loads(schema.string)
    obj['url']=url
    obj['mainEntity']['url']=url
    obj['mainEntity']['image']=url+'assets/outdoors.webp'
    schema.string=json.dumps(obj,ensure_ascii=False,indent=2)
p.write_text(str(s),encoding='utf-8')
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>'+escape(url)+'</loc></url>\n</urlset>\n',encoding='utf-8')
(root/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+url+'sitemap.xml\n',encoding='utf-8')
print('SEO configured for',url)
