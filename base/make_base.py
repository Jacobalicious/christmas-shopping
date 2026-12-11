# Makes the NFC figure base + a quick fit-test coupon (STL). Run: python make_base.py
import trimesh, numpy as np
from trimesh.creation import cylinder, box
S = 128

def cyl(r, h, z0=0, x=0, y=0):
    c = cylinder(radius=r, height=h, sections=S); c.apply_translation([x, y, z0 + h/2]); return c

def pocket(d, depth, x=0, y=0):
    # round pocket on the underside + thumb notch to push the tag out
    p = cyl(d/2, depth + 0.01, -0.01, x, y)
    n = box([8, 6, depth + 0.01]); n.apply_translation([x + d/2, y, depth/2 - 0.005])
    return trimesh.boolean.union([p, n])

# Real base: 60 mm round, 6 mm tall, chamfered top edge, tag pocket underneath
D, H, CH = 60, 6, 1.2
rings = [cyl(D/2 - CH * (i + 1) / 6, CH / 6, H - CH + CH * i / 6) for i in range(6)]
body = trimesh.boolean.union([cyl(D/2, H - CH)] + rings)
base = trimesh.boolean.difference([body, pocket(25.6, 1.2)])
base.export("nfc_base_60mm.stl")

# Fit test: 2.4 mm coupon, two pockets (1 dot = 25.3 snug, 2 dots = 25.6 loose)
c = box([64, 32, 2.4]); c.apply_translation([0, 0, 1.2])
dots = [cyl(1, 0.6, 2.4, -15, 0), cyl(1, 0.6, 2.4, 13, 0), cyl(1, 0.6, 2.4, 17, 0)]
c = trimesh.boolean.union([c] + dots)
coupon = trimesh.boolean.difference([c, pocket(25.3, 1.2, -15, 0), pocket(25.6, 1.2, 15, 0)])
coupon.export("nfc_fit_test.stl")
for m, n in [(base, "base"), (coupon, "coupon")]:
    print(n, m.is_watertight, np.round(m.extents, 2))
