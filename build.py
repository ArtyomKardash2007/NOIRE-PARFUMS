#!/usr/bin/env python3
"""Собирает весь сайт в один автономный файл dist/noire.html."""
import base64, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root/'index.html').read_text(encoding='utf-8')
uri = lambda p, m: f"data:{m};base64," + base64.b64encode((root/p).read_bytes()).decode()
html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">\n?', lambda m: '<style>\n'+(root/m[1]).read_text(encoding='utf-8')+'</style>\n', html)
html = html.replace('assets/img/favicon.png', uri('assets/img/favicon.png', 'image/png'))
assets = ','.join(f"'{n}':'{uri(f'assets/img/{n}.jpg','image/jpeg')}'" for n in ('logo-mark', 'logo-full'))
html = html.replace('<script src="js/data/departments.js"></script>', f'<script>window.NOIRE={{assets:{{{assets}}}}};</script>\n<script src="js/data/departments.js"></script>')
html = re.sub(r'<script src="(js/[^"]+)"></script>', lambda m: '<script>\n'+(root/m[1]).read_text(encoding='utf-8')+'</script>', html)
(root/'dist').mkdir(exist_ok=True)
(root/'dist/noire.html').write_text(html, encoding='utf-8')
