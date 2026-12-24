#!/usr/bin/env python3
"""Run once the domain is live:  python3 tools/set-domain.py https://www.example.org
Rewrites canonical and share-preview addresses and writes sitemap.xml."""
import pathlib, re, sys

if len(sys.argv) != 2 or not sys.argv[1].startswith('https://'):
    sys.exit('Usage: set-domain.py https://your-domain')
new = sys.argv[1].rstrip('/')
root = pathlib.Path(__file__).resolve().parent.parent
pages = sorted(root.glob('*.html'))
old = re.search(r'rel="canonical" href="(https://[^/"]+)', (root / 'index.html').read_text()).group(1)
urls = []
for page in pages:
    text = page.read_text().replace(old, new)
    page.write_text(text)
    if 'name="robots" content="noindex"' not in text:
        urls.append(new + ('/' if page.name == 'index.html' else '/' + page.name))
(root / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
(root / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {new}/sitemap.xml\n')
print(f'{old} -> {new}: {len(pages)} pages, {len(urls)} in sitemap')
