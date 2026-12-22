"""Packs game/ into one file that opens anywhere: private/snowball-clash.html"""
import re, pathlib
g = pathlib.Path(__file__).resolve().parent.parent / 'game'
h = (g / 'index.html').read_text(encoding='utf-8')
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + (g / m[1]).read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>', h)
out = g.parent / 'private' / 'snowball-clash.html'
out.write_text(h, encoding='utf-8'); print(out, len(h))
