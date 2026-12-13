# NFC figure base with the sticker SEALED INSIDE: print pauses, drop tag in pocket, resume. No drawer, no bridges.
# Run: python make_embed.py [diameter]   (diameter = the figurine's stand width, default 40)
import sys, trimesh, numpy as np
from trimesh.creation import cylinder
S = 128
D = float(sys.argv[1]) if len(sys.argv) > 1 else 40.0
H, CH = 3.0, 0.6            # base height, top edge chamfer
TAG = 26.0                  # pocket for a 25 mm round sticker (a little slack for dropping it in)
FLOOR, DEPTH = 0.6, 1.0     # plastic under the tag, pocket depth. 0.6 let the nozzle knock the tag out; peel backing + stick it down
LAYER = 0.2

def cyl(r, h, z0=0):
    c = cylinder(radius=r, height=h, sections=S); c.apply_translation([0, 0, z0 + h/2]); return c
rings = [cyl(D/2 - CH*(i+1)/3, CH/3, H - CH + CH*i/3) for i in range(3)]
outer = trimesh.boolean.union([cyl(D/2, H - CH)] + rings)
base = trimesh.boolean.difference([outer, cyl(TAG/2, DEPTH + 0.001, FLOOR)])
f = f"nfc_embed_base_{D:g}mm.stl"; base.export(f)
top = FLOOR + DEPTH
print(f, base.is_watertight, np.round(base.extents, 1))
print(f"Pocket top z={top:.1f} mm. In Bambu Studio add the PAUSE at the layer whose height is {top + LAYER:.1f} mm "
      f"(first layer printed over the pocket). Drop the tag in, resume.")
