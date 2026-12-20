# Put a figurine with no flat stand (e.g. Dad's motorbike) on a thin stadium "road" base with a hidden NFC pocket.
# One colour (paint stripped). Adds pocket (negative part) + support blocker over it so trees can't grow inside.
# Run: python add_nfc_plinth.py in.3mf out.3mf <height_mm> [len=70] [wid=34] [thick=3.6]
# Print with a PAUSE before the layer with top_z 2.2 (pocket z 0.6-2.2), drop tag in, resume.
import zipfile, sys, re, math
src, dst, H = sys.argv[1], sys.argv[2], float(sys.argv[3])
SLOT = 'slot' in sys.argv; LIP = 'lip' in sys.argv; sys.argv = [a for a in sys.argv if a not in ('slot', 'lip')]
# lip: pocket runs 6mm under a lip at the back (+y). Pause at top_z 3.0 (lip already ~1/4 over the hole), drop tag in, slide it under the lip, resume.  # slot: tag slides in from the back after printing, no pause
L, W, T = [float(a) for a in (sys.argv[4:] + ['70', '34', '3.6'][len(sys.argv[4:]):])]
FLOOR, DEPTH, TAG, SINK = 0.6, 1.6, 26.0, 0.4

zi = zipfile.ZipFile(src)
objpath = [n for n in zi.namelist() if n.startswith('3D/Objects/')][-1]
obj = re.sub(r' paint_color="[^"]*"', '', zi.read(objpath).decode())
v = [tuple(map(float, m)) for m in re.findall(r'<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"', obj)]
zmin, zmax = min(p[2] for p in v), max(p[2] for p in v)
s = H / (zmax - zmin)
low = [p for p in v if p[2] < zmin + 0.02 * (zmax - zmin)]
cx = (min(p[0] for p in low) + max(p[0] for p in low)) / 2
cy = (min(p[1] for p in low) + max(p[1] for p in low)) / 2
top = zmin + SINK / s                     # base top: tyres sink SINK mm into it
bot = top - T / s
pid = max(int(i) for i in re.findall(r'<object id="(\d+)"', obj)) + 1

def prism(outline, z0, z1, oid):
    # extruded convex polygon (unscaled coords), fan-capped
    n = len(outline)
    vs = [(cx, cy, z0), (cx, cy, z1)] + [(x, y, z) for z in (z0, z1) for x, y in outline]
    ts = []
    for i in range(n):
        j = (i + 1) % n
        ts += [(0, 2+j, 2+i), (1, 2+n+i, 2+n+j), (2+i, 2+j, 2+n+j), (2+i, 2+n+j, 2+n+i)]
    return (f'<object id="{oid}" type="model"><mesh><vertices>' +
            ''.join(f'<vertex x="{x:.4f}" y="{y:.4f}" z="{z:.4f}"/>' for x, y, z in vs) + '</vertices><triangles>' +
            ''.join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a, b, c in ts) + '</triangles></mesh></object>')

def circle(r, n=96, dy=0):
    return [(cx + r*math.cos(2*math.pi*i/n), cy + dy + r*math.sin(2*math.pi*i/n)) for i in range(n)]

def hull(r, y0, y1, n=48):  # stadium along y: circles of radius r at cy+y0 and cy+y1
    pts = [(cx + r*math.cos(a), cy + y1 + r*math.sin(a)) for a in (math.pi*i/n for i in range(n+1))]
    return pts + [(cx + r*math.cos(a), cy + y0 + r*math.sin(a)) for a in (math.pi*(1 + i/n) for i in range(n+1))]

def stadium(l, w, n=48):
    r, hl = w / 2, l / 2 - w / 2
    pts = [(cx + hl + r*math.cos(a), cy + r*math.sin(a)) for a in (math.pi*(-0.5 + i/n) for i in range(n+1))]
    pts += [(cx - hl + r*math.cos(a), cy + r*math.sin(a)) for a in (math.pi*(0.5 + i/n) for i in range(n+1))]
    return pts

z = lambda mm: bot + mm / s                # mm above bed -> object z
if LIP:  # open hole (to z 2.8) at front, pocket (to z 2.2) runs 6mm further back under a 0.6mm lip
    r, a, b = TAG/2/s, -3/s, 3/s
    parts = [('nfc_base', 'normal_part', prism(stadium(L/s, W/s), bot, top, pid)),
             ('nfc_hole', 'negative_part', prism(circle(r, dy=a), z(FLOOR), z(FLOOR+DEPTH+0.6), pid+1)),
             ('nfc_under_lip', 'negative_part', prism(hull(r, a, b), z(FLOOR), z(FLOOR+DEPTH), pid+2)),
             ('nfc_no_support', 'support_blocker', prism(hull(r+1/s, a, b), z(FLOOR-0.2), z(FLOOR+DEPTH+1.0), pid+3))]
else:
  parts = [('nfc_base', 'normal_part', prism(stadium(L/s, W/s), bot, top, pid)),
         ('nfc_pocket', 'negative_part', prism(circle(TAG/2/s), z(FLOOR), z(FLOOR+DEPTH), pid+1)),
         ('nfc_no_support', 'support_blocker', prism(circle((TAG/2+1)/s), z(FLOOR-0.2), z(FLOOR+DEPTH+0.4), pid+2))]
if SLOT:  # open channel from the pocket out through the back (+y) edge, same width/height as the pocket
    hw, y1 = TAG/2/s, cy + (max(L, W)/2 + 2)/s
    rect = [(cx-hw, cy-2/s), (cx+hw, cy-2/s), (cx+hw, y1), (cx-hw, y1)]
    parts.append(('nfc_slot', 'negative_part', prism(rect, z(FLOOR), z(FLOOR+DEPTH), pid+3)))
    parts.append(('nfc_slot_no_support', 'support_blocker', prism([(cx-hw-1/s, cy-2/s), (cx+hw+1/s, cy-2/s), (cx+hw+1/s, y1), (cx-hw-1/s, y1)], z(FLOOR-0.2), z(FLOOR+DEPTH+0.4), pid+4)))
obj = obj.replace('</resources>', ''.join(p[2] for p in parts) + '</resources>')

zo = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
for it in zi.infolist():
    b = zi.read(it.filename)
    if it.filename == objpath:
        b = obj.encode()
    elif it.filename == '3D/3dmodel.model':
        t = b.decode()
        comps = ''.join(f'<component p:path="/{objpath}" objectid="{pid+k}" transform="1 0 0 0 1 0 0 0 1 0 0 0"/>' for k in range(len(parts)))
        t = re.sub(r'(<component [^>]*/>)', lambda m: m.group(1) + comps, t, count=1)
        t = re.sub(r'(<item [^>]*transform=")[^"]*"',
                   rf'\g<1>{s:.5f} 0 0 0 {s:.5f} 0 0 0 {s:.5f} {128 - s*cx:.3f} {128 - s*cy:.3f} {-s*bot:.4f}"', t)
        b = t.encode()
    elif it.filename == 'Metadata/model_settings.config':
        t = b.decode()
        extra = ''.join(f'\n    <part id="{pid+k}" subtype="{sub}">\n      <metadata key="name" value="{nm}"/>\n      <metadata key="extruder" value="1"/>\n    </part>'
                        for k, (nm, sub, _) in enumerate(parts))
        b = t.replace('</part>', '</part>' + extra, 1).encode()
    zo.writestr(it, b)
zo.close()
print(f'scale {s:.4f}: figure {H} mm tall + base {T} mm; base {L}x{W} mm; pocket z {FLOOR}-{FLOOR+DEPTH} mm. '
      f'Footprint centre ({cx:.1f},{cy:.1f}). ' + ('LIP: PAUSE before top_z 3.0, drop tag in, slide it back under the lip.' if LIP else 'SLOT at back: no pause, slide tag in after.' if SLOT else f'PAUSE before top_z {FLOOR+DEPTH:.1f}.'))
