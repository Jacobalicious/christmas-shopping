# Scale a Bambu figurine 3MF and add a hidden NFC tag pocket inside its stand (negative part, paint kept).
# Run: python add_nfc_pocket.py in.3mf out.3mf <stand_mm> [floor=0.6] [depth=1.6] [tag=26]
# Print with a PAUSE at the first layer above floor+depth, drop the tag in, resume.
import zipfile, sys, re, math
src, dst, stand = sys.argv[1], sys.argv[2], float(sys.argv[3])
FLOOR, DEPTH, TAG = [float(a) for a in (sys.argv[4:] + ['0.6', '1.6', '26'][len(sys.argv[4:]):])]
zi = zipfile.ZipFile(src)
objpath = [n for n in zi.namelist() if n.startswith('3D/Objects/')][-1]
obj = zi.read(objpath).decode()
xs = [float(x) for x in re.findall(r'<vertex x="([^"]+)"', obj)]
s = stand / (max(xs) - min(xs))            # scale so the stand footprint = stand mm
import re as _r
_v = [tuple(map(float, m)) for m in _r.findall(r'<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"', obj)]
_z0 = min(p[2] for p in _v); _low = [p for p in _v if p[2] < _z0 + 0.5]
cx = (min(p[0] for p in _low) + max(p[0] for p in _low)) / 2; cy = (min(p[1] for p in _low) + max(p[1] for p in _low)) / 2  # stand centre
pid = max(int(i) for i in re.findall(r'<object id="(\d+)"', obj)) + 1

# cylinder in UNSCALED object coords (item transform scales it with the figure)
N, r, z0, z1 = 96, TAG / 2 / s, FLOOR / s, (FLOOR + DEPTH) / s
vs = [(cx, cy, z0), (cx, cy, z1)] + [(cx + r*math.cos(2*math.pi*i/N), cy + r*math.sin(2*math.pi*i/N), z) for z in (z0, z1) for i in range(N)]
ts = []
for i in range(N):
    j = (i + 1) % N
    ts += [(0, 2+j, 2+i), (1, 2+N+i, 2+N+j), (2+i, 2+j, 2+N+j), (2+i, 2+N+j, 2+N+i)]
mesh = (f'<object id="{pid}" type="model"><mesh><vertices>' +
        ''.join(f'<vertex x="{x:.4f}" y="{y:.4f}" z="{z:.4f}"/>' for x, y, z in vs) + '</vertices><triangles>' +
        ''.join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a, b, c in ts) + '</triangles></mesh></object>')
obj = obj.replace('</resources>', mesh + '</resources>')

zo = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
for it in zi.infolist():
    b = zi.read(it.filename)
    if it.filename == objpath:
        b = obj.encode()
    elif it.filename == '3D/3dmodel.model':
        t = b.decode()
        t = re.sub(r'(<component [^>]*/>)', lambda m: m.group(1) + f'<component p:path="/{objpath}" objectid="{pid}" transform="1 0 0 0 1 0 0 0 1 0 0 0"/>', t, count=1)
        t = re.sub(r'(<item [^>]*transform=")1 0 0 0 1 0 0 0 1 ', rf'\g<1>{s:.5f} 0 0 0 {s:.5f} 0 0 0 {s:.5f} ', t)
        b = t.encode()
    elif it.filename == 'Metadata/model_settings.config':
        b = b.decode().replace('</part>', f'</part>\n    <part id="{pid}" subtype="negative_part">\n      <metadata key="name" value="nfc_pocket"/>\n    </part>', 1).encode()
    zo.writestr(it, b)
zo.close()
print(f'scale {s:.4f}, height ~{s*100:.0f}% of original; pocket z {FLOOR}-{FLOOR+DEPTH} mm, {TAG} mm wide. '
      f'PAUSE at first layer above {FLOOR+DEPTH} mm.')
