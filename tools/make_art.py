"""Turns the free art packs (private/assets-research/x-*) into game/art.js: every picture + the font, embedded.
Run from anywhere: python tools/make_art.py. Family looks are in PEOPLE below."""
import base64, io, json, pathlib, re
from PIL import Image, ImageDraw, ImageChops
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
A = R / 'private' / 'assets-research'
N, K, B, H = A / 'x-nemo/PNG@2x', A / 'x-physics-assets/PNG', A / 'x-background-elements-redux', A / 'x-h16/PNG/Foliage pack/Retina'
ART = {}
o = lambda p: Image.open(p).convert('RGBA')
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def save(name, im, trim=False, colors=160):
    x = y = 0; w, h = im.size
    if trim:
        bb = im.getbbox(); im = im.crop(bb); x, y = bb[:2]
    f = io.BytesIO(); im.quantize(colors, method=Image.Quantize.FASTOCTREE).save(f, 'PNG', optimize=True)
    ART[name] = {'s': 'data:image/png;base64,' + base64.b64encode(f.getvalue()).decode(), 'x': x, 'y': y, 'w': im.width, 'h': im.height}

def tint(im, h, only=None):
    im = im.copy(); px = im.load(); t = rgb(h)
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (only is None or only(r, g, b)): px[x, y] = t + (a,)
    return im
GRN = lambda r, g, b: g > 200 and r < 150
BLU = lambda r, g, b: b > 180 and r < 140 and g < 140

# ---- people: 330x400 sheet, middle x=165, feet at y=354 ----
PEOPLE = {
  'jacob':   dict(front='chupchik', hair='#6b4630', shirt='#8b6cf0', pants='#39415f', hat='beanie', hc='#ff5a7d', brim='#ff9db1', extra='strings'),
  'mom':     dict(back='short', front='regular', hair='#e9c885', shirt='#5fa37c', pants='#45669c', hat='cap', hc='#25325c', brim='#18213f', extra='heart'),
  'dad':     dict(front='straight', hair='#2b2524', shirt='#e33b4b', pants='#33313a', extra='moto'),
  'max':     dict(back='short', front='regular', hair='#f0c45c', shirt='#33343f', pants='#3a4f94', hat='cap', hc='#33343f', brim='#2f9a5b'),
  'henry':   dict(front='chupchik', hair='#dba74f', shirt='#fff1d2', pants='#2f3a5f'),
  'makenna': dict(back='long', front='elegant', hair='#f5c04f', shirt='#fff1e0', sleeve='#6fcbe0', pants='#8fb4ea', glass='shades'),
  'jaden':   dict(front='regular', hair='#5f3b28', shirt='#2b6350', pants='#4b4f5b', extra='jacket'),
  'ben':     dict(front='curly', hair='#b06f45', shirt='#8790a6', pants='#3f618f'),
  'oriana':  dict(back='long', front='regular', hair='#2f292e', shirt='#e58fb0', pants='#4f74a8', glass='square'),
}
X, Y, CX = 20, 40, 165
def big(fn):  # smooth flat shapes: draw at 4x, shrink
    M = Image.new('RGBA', (1320, 1600)); fn(ImageDraw.Draw(M), lambda *v: [k * 4 for k in v]); return M.resize((330, 400), Image.LANCZOS)
def person(id, front, hair, shirt, pants, back=None, sleeve=None, glass=None, hat=None, hc=None, brim=None, extra=None, beard=None):
    U = Image.new('RGBA', (330, 400)); O = U.copy()
    if back: U.alpha_composite(tint(o(N / f'hairs/back/{back}.brown.png'), hair), (X, Y))
    for s in (-1, 1): U.alpha_composite(tint(o(N / 'pants/pants.png'), pants, BLU), (CX - 13 + s * 18, Y + 266))
    arm = Image.new('RGBA', (130, 130)); arm.alpha_composite(o(N / 'skin/tint_1/arm.png'), (53, 60)); arm.alpha_composite(tint(o(N / 'sleeves/green.long.png'), sleeve or shirt, GRN), (53, 60))
    O.alpha_composite(tint(tint(o(N / 'shirts/trousers.green.png'), pants, BLU), shirt, GRN), (CX - 35, Y + 226))
    def deco(d, q):
        if extra == 'moto': d.rectangle(q(CX - 6, Y + 226, CX + 6, Y + 254), fill='#2b2524'); d.rectangle(q(CX - 35, Y + 243, CX + 35, Y + 247), fill='white')
        if extra == 'jacket': d.polygon(q(CX - 14, Y + 226, CX + 14, Y + 226, CX + 10, Y + 254, CX - 10, Y + 254), fill='#eceef3'); d.rectangle(q(CX - 3, Y + 226, CX + 3, Y + 249), fill='#d8553f')
        if extra == 'strings':
            for s in (-1, 1): d.rounded_rectangle(q(CX + s * 9 - 2, Y + 226, CX + s * 9 + 2, Y + 247), radius=8, fill='white')
    O.alpha_composite(big(deco))
    O.alpha_composite(o(N / 'skin/tint_1/head.cheeks.png'), (X, Y)); O.alpha_composite(tint(o(N / f'hairs/front/{front}.brown.png'), hair), (X, Y))
    if beard: O.alpha_composite(o(N / f'beards/{beard}.png'), (X, Y))
    if hat:
        def cap(d, q):
            top = Y + 44
            if hat == 'beanie': d.ellipse(q(CX - 22, Y + 12, CX + 22, Y + 56), fill='white')
            d.rounded_rectangle(q(CX - 93, top, CX + 93, Y + 180), radius=290, fill=hc); d.rectangle(q(0, Y + 113, 330, 400), fill=(0, 0, 0, 0))
            if hat == 'beanie': d.rounded_rectangle(q(CX - 99, Y + 94, CX + 99, Y + 128), radius=64, fill=brim)
            else: d.rounded_rectangle(q(CX - 97, Y + 102, CX + 97, Y + 126), radius=48, fill=brim)
            if extra == 'heart':
                for s in (-1, 1): d.ellipse(q(CX + s * 7 - 8.5, Y + 68, CX + s * 7 + 8.5, Y + 85), fill='white')
                d.polygon(q(CX - 14.5, Y + 80, CX + 14.5, Y + 80, CX, Y + 95), fill='white')
        O.alpha_composite(big(cap))
    save(id + '-under', U, True); save(id + '-arm', arm); save(id + '-over', O, True)
    if glass:
        g = o(N / f'glasses/square.black.png')
        if glass == 'shades':
            bb = g.getbbox(); y = (bb[1] + bb[3]) // 2
            for x in (bb[0] + (bb[2] - bb[0]) // 4, bb[2] - (bb[2] - bb[0]) // 4):
                ImageDraw.floodfill(g, (x, y), (74, 52, 98, 255), thresh=200)
                ImageDraw.Draw(g).line((x - 12, y + 9, x + 8, y - 13), fill=(150, 122, 180, 255), width=7)
        Z = Image.new('RGBA', (330, 400)); Z.alpha_composite(g, (X, Y)); save(id + '-glass', Z, True)
for i, p in PEOPLE.items(): person(i, **p)
# the trophy outfits: everybody in gold, and the secret Santa
for i, p in PEOPLE.items():
    g = {**p, 'shirt': '#ffc928', 'sleeve': '#ffd95c', 'pants': '#d8930f'}
    if 'hat' in p: g.update(hc='#ffc928', brim='#fff0b0')
    person(i + '-gold', **{k: v for k, v in g.items() if k != 'glass' and not (k == 'extra' and v in ('moto', 'jacket'))})
person('santa', front='regular', hair='#ffffff', shirt='#d8323f', pants='#8f1f2b', hat='beanie', hc='#d8323f', brim='#ffffff', beard='long.white')
for f in ('smile', 'evil', 'gloating', 'fright', 'dead', 'tempered', 'cute'):
    Z = Image.new('RGBA', (330, 400)); Z.alpha_composite(o(N / f'faces/{f}.png').crop((0, 0, 290, 286)), (X, Y)); save('face-' + f, Z, True)

# ---- blocks: whole, chipped, cracked for each shape ----
IDX = {'wood': ('Wood', dict(v=(19, 24, 51), h=(12, 15, 47), b=(11, 14, 46), q=(17, 22, 49), r=(54, 5, 43))),
       'ice': ('Glass', dict(v=(21, 26, 53), h=(14, 17, 49), b=(13, 16, 48), q=(19, 24, 51), r=(1, 7, 45))),
       'brick': ('Stone', dict(v=(20, 25, 52), h=(13, 16, 48), b=(12, 15, 47), q=(18, 23, 50), r=(0, 6, 44))),
       'steel': ('Metal', dict(v=(20, 25, 55), h=(13, 16, 51), b=(12, 15, 50), q=(18, 23, 53), r=(0, 6, 44)))}
# steel is made darker, else it looks like ice
def dark(im): z = ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, (150, 158, 178))); z.putalpha(im.getchannel('A')); return z
for m, (d, t) in IDX.items():
    for k, ns in t.items():
        for i, n in enumerate(ns): save(f'{m}-{k}{i}', (dark if m == 'steel' else lambda im: im)(o(K / f'{d} elements/element{d}{n:03}.png')))
    for i in (1, 2, 3): save(f'{m}-bit{i}', dark(o(K / f'Debris/debrisStone_{i}.png')) if m == 'steel' else o(K / f'Debris/debris{d}_{i}.png'))
for c in ('Red', 'Blue', 'Green', 'Yellow'): save('flag' + c, o(K / f'Other/flag{c}.png'))
save('star', o(K / 'Other/starGold.png')); save('nostar', o(K / 'Other/starSilver.png')); save('bush', o(K / 'Other/frozenBush.png'))

# ---- scenery: far things get washed toward the sky colour so the fort stands out ----
def wash(im, k, col='#b9e0f6'):
    c = Image.new('RGBA', im.size, rgb(col) + (255,)); m = Image.blend(im, c, k); m.putalpha(im.getchannel('A')); return m
P = B / 'PNG/Default'
for n in ('houseSmallAlt1', 'house1', 'houseAlt1', 'houseAlt2', 'treePineSnow', 'treePineFrozen'): save('far-' + n, wash(o(P / f'{n}.png'), .42))
for i, n in enumerate(sorted(H.glob('*.png'))[1:3]): save(f'xmas{i}', o(n)); save(f'far-xmas{i}', wash(o(n), .3))
save('pine', o(P / 'treePineSnow.png'))
for n in (4, 6, 8): save(f'cloud{n}', o(P / f'cloud{n}.png'))
bg = o(B / 'Backgrounds/backgroundForest.png'); f = io.BytesIO()
ImageChops.multiply(bg.convert('RGB'), Image.new('RGB', bg.size, (196, 224, 246))).save(f, 'WEBP', quality=88)
ART['bg'] = {'s': 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode(), 'x': 0, 'y': 0, 'w': bg.width, 'h': bg.height}

# ---- Twemoji pictures, some in other colours: {old: new} ----
ICY = {'5C913B': '3f86c9', '77B255': '7cc4ee', '3E721D': '2b5f9b', 'A6D388': 'c9ecfb', 'FFCC4D': 'fff3dc', 'DD2E44': 'ff7d9c'}
SPACE = {'55ACEE': '6a3fb0', '3B88C3': '4a2a86', '226699': '2b1758', 'BBDDF5': 'b79af0', '269': '2b1758'}
GOLDBOX = {'FDD888': 'FFC21F', 'FCAB40': 'E89A0C', 'DA2F47': '8b6cf0'}
# ---- Twemoji snowman, present, cookie, boomerang ----
COL = {'flake': {'88C9F9': 'ffffff'}, 'dragon': ICY, 'hole': SPACE, 'giftgold': GOLDBOX}
def recolor(svg, m): return re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b', lambda h: '#' + {k.upper(): v for k, v in m.items()}.get(h[1].upper(), h[1]), svg)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); pg = b.new_page(viewport={'width': 200, 'height': 200})
    for n, c in (('snowman', '26c4'), ('gift', '1f381'), ('cookie', '1f36a'), ('boomerang', '1fa83'), ('stone', '1f94c'), ('firecracker', '1f9e8'), ('icecube', '1f9ca'),
                 ('dragon', '1f409'), ('hole', '1f300'), ('avalanche', '1f3d4'), ('magnet', '1f9f2'), ('gem', '1f48e'), ('cup', '1f3c6'), ('heart', '2764'), ('flake', '2744'), ('mushroom', '1f344'), ('shieldpic', '1f6e1'), ('giftgold', '1f381')):
        pg.set_content('<style>body{margin:0;background:transparent}svg{width:200px;height:200px}' + ('svg{box-sizing:border-box;padding:9px;filter:' + ' '.join(f'drop-shadow({x}px {y}px 0 #fff)' for x, y in ((5, 0), (-5, 0), (0, 5), (0, -5))) + '}' if n in ('boomerang', 'stone', 'firecracker', 'icecube', 'dragon', 'hole', 'avalanche', 'magnet') else '') + '</style>' + recolor((A / f'x-twemoji/{c}.svg').read_text(), COL.get(n, {})))
        save(n, Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'))
    b.close()
# ---- trophy blocks: the frame of the explosive blocks, filled with a colour and a picture. Whole, chipped, cracked ----
pics = {n: Image.open(io.BytesIO(base64.b64decode(ART[n]['s'].split(',')[1]))).convert('RGBA') for n in ('mushroom', 'shieldpic', 'gem')}
YEL = lambda r, g, b: r > 180 and b < 90 and g > 120
def shade(im, col): z = ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, rgb(col))); z.putalpha(im.getchannel('A')); return z
for m, fill, frame, pic, bit in (('bouncy', '#ff9db1', '#ff8fb4', 'mushroom', '#ff8fb4'), ('shield', '#8fd6ff', '#7fa6e8', 'shieldpic', '#7fa6e8'), ('diamond', '#d9f6ff', '#a8f0ff', 'gem', '#a8f0ff')):
    for i, n in enumerate((11, 14, 49)):
        im = o(K / f'Explosive elements/elementExplosive{n:03}.png'); px = im.load(); yel = {(x, y) for y in range(im.height) for x in range(im.width) if YEL(*px[x, y][:3])}
        im = shade(im, frame); px = im.load(); f = rgb(fill)
        for x, y in yel: px[x, y] = f + (255,)
        g = pics[pic].copy(); g.thumbnail((int(im.width * .5),) * 2); im.alpha_composite(g, ((im.width - g.width) // 2, (im.height - g.height) // 2)); save(f'{m}-q{i}', im)
    for i in (1, 2, 3): save(f'{m}-bit{i}', shade(o(K / f'Debris/debrisStone_{i}.png'), bit))
font = 'data:font/ttf;base64,' + base64.b64encode((A / 'x-font/LuckiestGuy.ttf').read_bytes()).decode()
out = R / 'game/art.js'
out.write_text('// Made by tools/make_art.py. Do not edit. Credits: see CREDITS.md\nconst FONT=' + json.dumps(font) + ',ART=' + json.dumps(ART, separators=(',', ':')) + ';\n', encoding='utf-8')
print(out, len(ART), 'pictures', out.stat().st_size // 1024, 'KB')
