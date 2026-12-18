"""Make a self-contained 3D paint-guide viewer (HTML) from a Bambu/Aimia painted 3MF.

python tools/make_paint_viewer.py private/dad-moto.3mf private/dad-paint.html "Dad" [grid_mm] ["Hair,Skin,..."]
Output goes in private/ (git-ignored) because it embeds the family model.
"""
import base64, re, sys, zipfile, json
import numpy as np

src, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
grid = float(sys.argv[4]) if len(sys.argv) > 4 else 0.25
names = sys.argv[5].split(',') if len(sys.argv) > 5 else []  # optional colour names, filament order

z = zipfile.ZipFile(src)
obj = [n for n in z.namelist() if n.startswith('3D/Objects/') and n.endswith('.model')]
s = z.read(obj[0] if obj else '3D/3dmodel.model').decode()
proj = z.read('Metadata/project_settings.config').decode()
cols = json.loads(re.search(r'"filament_colour"\s*:\s*(\[[^\]]*\])', proj).group(1))

V = np.array(re.findall(r'<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"', s), dtype=np.float32)
tri = re.findall(r'<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"(?: paint_color="([0-9A-F]*)")?', s)
F = np.array([t[:3] for t in tri], dtype=np.int64)
# Bambu mmu codes: "4"=filament1, "8"=2, "0C"=3, "1C"=4, "2C"=5 ...
code = {'': 0, '4': 0, '8': 1, '0C': 2, '1C': 3, '2C': 4, '3C': 5, '4C': 6, '5C': 7, '6C': 8}
C = np.array([code.get(t[3], 0) for t in tri], dtype=np.uint8)
print('in', len(V), 'verts', len(F), 'tris')

# vertex clustering decimation
q = np.round(V / grid).astype(np.int64)
_, inv = np.unique(q, axis=0, return_inverse=True)
inv = inv.ravel()
nV = np.zeros((inv.max() + 1, 3)); cnt = np.bincount(inv)
np.add.at(nV, inv, V); nV /= cnt[:, None]
F2 = inv[F]
ok = (F2[:, 0] != F2[:, 1]) & (F2[:, 1] != F2[:, 2]) & (F2[:, 0] != F2[:, 2])
F2, C2 = F2[ok], C[ok]
key = np.sort(F2, axis=1)
_, first = np.unique(key, axis=0, return_index=True)
F2, C2 = F2[first], C2[first]
nV = nV - nV.mean(0)
print('out', len(nV), 'verts', len(F2), 'tris')

b64 = lambda a: base64.b64encode(a.tobytes()).decode()
used = sorted(set(C2.tolist()))
area = {i: int((C2 == i).sum()) for i in used}
html = open(__file__.replace('make_paint_viewer.py', 'paint_viewer_template.html'), encoding='utf8').read()
html = (html.replace('__TITLE__', title)
        .replace('__POS__', b64(nV.astype(np.float32)))
        .replace('__IDX__', b64(F2.astype(np.uint32)))
        .replace('__COL__', b64(C2))
        .replace('__PALETTE__', json.dumps([cols[i] if i < len(cols) else '#ff00ff' for i in range(max(used) + 1)]))
        .replace('__COUNTS__', json.dumps(area))
        .replace('__NAMES__', json.dumps(names)))
open(out, 'w', encoding='utf8').write(html)
print('wrote', out, len(html) // 1024, 'KB')
