# NFC figure base with a screw-in cap that holds the tag. Run: python make_base.py
# Outputs: nfc_base_60mm.stl, nfc_cap.stl, and a quick thread test (nfc_test_ring.stl + same cap)
import trimesh, numpy as np
from trimesh.creation import cylinder, box
S = 128
PITCH, DEPTH, R_MINOR, CLEAR = 3.0, 1.2, 15.0, 0.35   # thread (major dia 32.4 mm)
FL_D, FL_H = 40.0, 1.6                               # cap flange
PLUG_H, HOLE_H = 4.0, 4.6                            # thread length on cap / in base

def cyl(r, h, z0=0, x=0, y=0):
    c = cylinder(radius=r, height=h, sections=S); c.apply_translation([x, y, z0 + h/2]); return c

def thread(r0, depth, pitch, h, z0=0, segs=180, dz=0.1):
    """Solid screw: radius varies with height and angle; 45 deg chamfer at both ends."""
    th = np.linspace(0, 2*np.pi, segs, endpoint=False)
    zs = np.linspace(0, h, int(h/dz) + 1)
    def prof(u):  # trapezoid over one pitch: root, rise, crest, fall
        u = u % 1.0; a, b, c = 0.1, 0.5, 0.6
        return np.where(u < a, 0, np.where(u < a+0.4, (u-a)/0.4, np.where(u < c, 1, np.where(u < c+0.4, 1-(u-c)/0.4, 0))))
    Z, T = np.meshgrid(zs, th, indexing="ij")
    r = r0 + depth * prof((Z - pitch*T/(2*np.pi)) / pitch)
    r = np.minimum(r, r0 + np.minimum(Z, h - Z))          # lead-in chamfer
    V = np.stack([r*np.cos(T), r*np.sin(T), Z + z0], -1).reshape(-1, 3)
    n, m = len(zs), segs; F = []
    for i in range(n-1):
        for j in range(m):
            a, b = i*m + j, i*m + (j+1) % m; c, d = a + m, b + m
            F += [[a, b, d], [a, d, c]]
    bot, top = len(V), len(V) + 1
    V = np.vstack([V, [0, 0, z0], [0, 0, z0 + h]])
    for j in range(m):
        F += [[bot, (j+1) % m, j], [top, (n-1)*m + j, (n-1)*m + (j+1) % m]]
    t = trimesh.Trimesh(V, np.array(F)); t.fix_normals(); return t

def chamfered(d, h, ch=1.2):
    rings = [cyl(d/2 - ch*(i+1)/6, ch/6, h - ch + ch*i/6) for i in range(6)]
    return trimesh.boolean.union([cyl(d/2, h - ch)] + rings)

def holder(body):  # cut flange recess + threaded hole from the underside
    return trimesh.boolean.difference([body, cyl(FL_D/2 + 0.4, FL_H + 0.2, -0.01),
                                       thread(R_MINOR + CLEAR, DEPTH, PITCH, HOLE_H + 0.4, FL_H - 0.2)])

# Cap: flange (flat on the bed) + screw plug with the tag pocket on top, coin slot underneath
cap = trimesh.boolean.union([cyl(FL_D/2, FL_H), thread(R_MINOR, DEPTH, PITCH, PLUG_H, FL_H - 0.01)])
slot = box([22, 2.2, 1.0]); slot.apply_translation([0, 0, 0.49])
cap = trimesh.boolean.difference([cap, cyl(25.6/2, 1.0, FL_H + PLUG_H - 1.0 + 0.01), slot])

base = holder(chamfered(60, 9))           # 3 mm of plastic above the tag
ring = holder(cyl(23, FL_H + HOLE_H + 0.8)) # quick test: same thread, thin top
for m, f in [(base, "nfc_base_60mm"), (cap, "nfc_cap"), (ring, "nfc_test_ring")]:
    m.export(f + ".stl"); print(f, m.is_watertight, np.round(m.extents, 1))
import os; os.path.exists("nfc_fit_test.stl") and os.remove("nfc_fit_test.stl")
