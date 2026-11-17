#!/usr/bin/env python3
"""Set a verified Instagram account on this static site without editing HTML.

Usage: python configure_socials.py YOUR_INSTAGRAM_USERNAME
Or:    python configure_socials.py https://www.instagram.com/YOUR_USERNAME/
"""
import json, re, sys
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlparse

if len(sys.argv) != 2:
    raise SystemExit('Usage: python configure_socials.py YOUR_INSTAGRAM_USERNAME')
raw = sys.argv[1].strip()
if raw.startswith('http'):
    u=urlparse(raw)
    if u.scheme != 'https' or u.netloc.lower() not in ('instagram.com','www.instagram.com'):
        raise SystemExit('Use an instagram.com HTTPS URL')
    raw=u.path.strip('/')
username=raw.lstrip('@').strip('/')
if not re.fullmatch(r'[A-Za-z0-9._]{1,30}',username):
    raise SystemExit('Not a valid Instagram username')
url=f'https://www.instagram.com/{username}/'
p=Path(__file__).parent/'index.html'
s=BeautifulSoup(p.read_text(encoding='utf-8'),'html.parser')
cards=s.select('[data-instagram-card]')
if not cards: raise SystemExit('Instagram card missing')
for card in cards:
    card.name='a'
    card['href']=url
    card['target']='_blank'
    card['rel']='noopener noreferrer me'
    card['aria-label']='Rinshid on Instagram, opens new tab'
    card.attrs.pop('title',None)
    card['class']=[c for c in card.get('class',[]) if c!='unlinked']
    label=card.select_one('[data-instagram-label]')
    if label:
        label.attrs.pop('hidden',None)
        label.string=('@'+username if 'social-link' in card.get('class',[]) else 'Instagram')
    arrow=card.select_one('[data-instagram-arrow]')
    if arrow:
        arrow.attrs.pop('hidden',None)
        arrow.string='↗'
schema=s.find('script',id='person-schema')
if schema:
    data=json.loads(schema.string)
    data['mainEntity']['sameAs']=[x for x in data['mainEntity']['sameAs'] if 'instagram.com/' not in x]
    data['mainEntity']['sameAs'].append(url)
    schema.string=json.dumps(data,ensure_ascii=False,indent=2)
p.write_text(str(s),encoding='utf-8')
print('Instagram set:',url)
