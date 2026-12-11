# NFC figure base with a dovetail drawer that slides in under the base. Run: python make_drawer.py
# v2: no bridges (base prints UPSIDE DOWN, channel open on top), no springy arms.
# Drawer bottom = base bottom, tag 0.6 mm from the table. Channel tapers so it goes in easy and snugs at the end.
import trimesh, numpy as np
from trimesh.creation import cylinder, box
S = 128
D, H, CH = 60.0, 9.0, 1.2          # base size + top edge chamfer
TAG = 25.6                         # 25 mm round sticker pocket
DEP = 2.4                          # drawer thickness = channel depth
WB = 30.0                          # drawer width at its bottom face; widens 45 deg going up
X0 = -TAG/2 - 2.0                  # closed end of channel
C_OPEN, C_END = 0.35, 0.12         # side clearance at the entrance / closed end

def cyl(r, h, z0=0):
    c = cylinder(radius=r, height=h, sections=S); c.apply_translation([0, 0, z0 + h/2]); return c
def bx(x0, x1, y, z0, z1):
    b = box([x1-x0, y, z1-z0]); b.apply_translation([(x0+x1)/2, 0, (z0+z1)/2]); return b
def dovetail(x0, x1, c0, c1, z0, z1, wb=WB):
    """Trapezoid prism along x: half width wb/2+c at z=0, +1 per mm of height (45 deg)."""
    pts = []
    for x, c in [(x0, c0), (x1, c1)]:
        for z in (z0, z1):
            hw = wb/2 + c + z
            pts += [[x, hw, z], [x, -hw, z]]
    return trimesh.convex.convex_hull(np.array(pts))

rings = [cyl(D/2 - CH*(i+1)/6, CH/6, H - CH + CH*i/6) for i in range(6)]
outer = trimesh.boolean.union([cyl(D/2, H - CH)] + rings)

chan = dovetail(X0, D, C_END, C_OPEN + (C_OPEN - C_END) * (D - D/2) / (D/2 - X0), -0.01, DEP)
base = trimesh.boolean.difference([outer, chan])

tray = dovetail(X0 + 0.3, D, 0, 0, 0, DEP)
drawer = trimesh.boolean.intersection([tray, cyl(D/2 - 0.2, DEP)])     # front follows the round edge
pocket = cyl(TAG/2, 1.8, DEP - 1.8)                                    # 0.6 mm floor under the tag
nail = bx(D/2 - 1.2, D, 14, 0.8, 1.6)                                   # fingernail groove on the front edge
grips = [bx(-0.6, 0.6, 20, -1, 0.4).apply_translation([x, 0, 0]) for x in (17, 19.5, 22)]  # thumb ridges underneath
drawer = trimesh.boolean.difference([drawer, pocket, nail] + grips)

base_print = base.copy(); base_print.apply_transform(trimesh.transformations.rotation_matrix(np.pi, [1, 0, 0]))
base_print.apply_translation([0, 0, -base_print.bounds[0][2]])
for m, f in [(base_print, "nfc_drawer_base_60mm"), (drawer, "nfc_drawer")]:
    m.export(f + ".stl"); print(f, m.is_watertight, np.round(m.extents, 1))
