# NFC figure base with a dovetail drawer that slides in under the base. Run: python make_drawer.py
# v3+: base prints RIGHT SIDE UP (so a figure can sit on top / be merged in) with NO supports:
#   channel is open on the bottom face, 45 deg dovetail walls, ceiling is a plain bridge with a 0.6 mm
#   gap above the drawer so bridge sag can't jam it. Thinner (5 mm). Looser fit than v2 (v2 0.12 was too tight).
import sys, trimesh, numpy as np
from trimesh.creation import cylinder, box
# v4: diameter = the figurine's own stand width (arg 1, default 40; 39 is the smallest that fits a 25 mm tag).
#   Drawer sides are straight for 0.6 mm then 45 deg (narrower than v3), back end is round like the tag.
S = 128
D = float(sys.argv[1]) if len(sys.argv) > 1 else 40.0
H, CH = 5.0, 0.8                   # base height, top edge chamfer
TAG = 25.6                         # 25 mm round sticker pocket
DEP = 2.4                          # drawer thickness
GAP = 0.6                          # air above drawer (bridge sag room)
HW0, Z0 = TAG/2 + 1.0, 0.6         # drawer half width below Z0, then widens 45 deg
C_OPEN, C_END = 0.45, 0.40         # horizontal side clearance: front half / back half (light friction)
FOOT = 0.4                         # extra mouth width on first layers (elephant foot)

def cyl(r, h, z0=0):
    c = cylinder(radius=r, height=h, sections=S); c.apply_translation([0, 0, z0 + h/2]); return c
def bx(x0, x1, y, z0, z1):
    b = box([x1-x0, y, z1-z0]); b.apply_translation([(x0+x1)/2, 0, (z0+z1)/2]); return b
def prism(x0, x1, c, z1):
    """Drawer profile + clearance c, extruded along x from x0 to x1, z from 0 to z1."""
    pts = []
    for x in (x0, x1):
        for z, hw in [(Z0, HW0), (z1, HW0 + z1 - Z0)]:
            pts += [[x, hw + c, z], [x, -hw - c, z]]
    low = bx(x0, x1, 2*(HW0 + c), -0.01, Z0 + 0.01)
    return trimesh.boolean.union([low, trimesh.convex.convex_hull(np.array(pts))])
def nosed(x0, c, z1):
    """Prism from far back to the front edge, with a round back end centred on the tag."""
    r = HW0 + (z1 - Z0) + c
    return trimesh.boolean.intersection([prism(x0, D, c, z1),
        trimesh.boolean.union([cyl(r, z1 + 0.02, -0.01), bx(0, D, 2*r + 1, -0.02, z1 + 0.02)])])

rings = [cyl(D/2 - CH*(i+1)/4, CH/4, H - CH + CH*i/4) for i in range(4)]
outer = trimesh.boolean.union([cyl(D/2, H - CH)] + rings)
TOP = DEP + GAP
chan = trimesh.boolean.union([nosed(-D, C_END, TOP), prism(0, D, C_OPEN, TOP),
    trimesh.boolean.intersection([bx(-D, D, 2*(HW0 + C_OPEN + FOOT), -0.01, 0.3), cyl(HW0 + C_OPEN + FOOT, 0.4, -0.05)]),
    bx(0, D, 2*(HW0 + C_OPEN + FOOT), -0.01, 0.3)])
base = trimesh.boolean.difference([outer, chan])

drawer = trimesh.boolean.intersection([nosed(-D, 0, DEP), cyl(D/2 - 0.2, DEP)])
pocket = cyl(TAG/2, 1.8, DEP - 1.8)                                    # 0.6 mm floor under the tag
grooves = [bx(x - 0.5, x + 0.5, 2*np.sqrt((D/2 - 1.2)**2 - (x + 0.5)**2), -0.01, 1.0)   # thumb grooves underneath
           for x in np.arange(TAG/2 + 1.4, D/2 - 1.6, 1.8)]
drawer = trimesh.boolean.difference([drawer, pocket] + grooves)
wall = D/2 - (HW0 + TOP - Z0 + C_END); print("side wall mm", round(wall, 2))

base_print = base.copy()
drawer_print = drawer.copy(); drawer_print.apply_translation([0, D/2 + 20, 0])
for m, f in [(base_print, f"nfc_drawer_base_{D:g}mm"), (drawer, "nfc_drawer")]:
    m.export(f + ".stl"); print(f, m.is_watertight, np.round(m.extents, 1))
trimesh.Scene({"base": base_print, "drawer": drawer_print}).export("nfc-drawer-test.3mf")
# section picture (cut across the channel)
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(8, 2.5))
for m, col in [(base, "#888"), (drawer, "#e44")]:
    sec = m.section(plane_origin=[-2, 0, 0], plane_normal=[1, 0, 0])
    p, _ = sec.to_2D(to_2D=[[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 0, 2], [0, 0, 0, 1]])
    for poly in p.polygons_full: ax.fill(*poly.exterior.xy, color=col)
ax.set_aspect("equal"); ax.set_title(f"{D:g}mm base cross-section: grey base (prints this way up), red drawer"); fig.savefig("drawer_section.png", dpi=110, bbox_inches="tight")
