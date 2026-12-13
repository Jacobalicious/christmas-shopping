# NFC figure base with a dovetail drawer that slides in under the base. Run: python make_drawer.py
# v3: base prints RIGHT SIDE UP (so a figure can sit on top / be merged in) with NO supports:
#   channel is open on the bottom face, 45 deg dovetail walls, ceiling is a plain bridge with a 0.6 mm
#   gap above the drawer so bridge sag can't jam it. Thinner (5 mm). Looser fit than v2 (v2 0.12 was too tight).
import trimesh, numpy as np
from trimesh.creation import cylinder, box
S = 128
D, H, CH = 60.0, 5.0, 0.8          # base diameter, height, top edge chamfer
TAG = 25.6                         # 25 mm round sticker pocket
DEP = 2.4                          # drawer thickness
GAP = 0.6                          # air above drawer (bridge sag room)
WB = 27.0                          # drawer width at its bottom face; widens 45 deg going up
X0 = -TAG/2 - 2.0                  # closed end of channel
C_OPEN, C_END = 0.45, 0.30         # horizontal side clearance: entrance / last 6 mm (light friction)
FOOT = 0.4                         # extra mouth width on first layers (elephant foot)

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

rings = [cyl(D/2 - CH*(i+1)/4, CH/4, H - CH + CH*i/4) for i in range(4)]
outer = trimesh.boolean.union([cyl(D/2, H - CH)] + rings)

XT = X0 + 6                                                    # taper zone end
chan = trimesh.boolean.union([
    dovetail(XT, D, C_OPEN, C_OPEN, -0.01, DEP + GAP),
    dovetail(X0, XT + 0.01, C_END, C_OPEN, -0.01, DEP + GAP),
    bx(X0, D, WB + 2*(C_OPEN + FOOT), -0.01, 0.3)])
base = trimesh.boolean.difference([outer, chan])

tray = dovetail(X0 + 0.4, D, 0, 0, 0, DEP)
drawer = trimesh.boolean.intersection([tray, cyl(D/2 - 0.2, DEP)])     # front follows the round edge
pocket = cyl(TAG/2, 1.8, DEP - 1.8)                                    # 0.6 mm floor under the tag
nail = bx(D/2 - 1.2, D, 14, 0.8, 1.6)                                   # fingernail groove on the front edge
drawer = trimesh.boolean.difference([drawer, pocket, nail])

base_print = base.copy()
drawer_print = drawer.copy(); drawer_print.apply_translation([0, D/2 + 22, 0])
for m, f in [(base_print, "nfc_drawer_base_60mm"), (drawer, "nfc_drawer")]:
    m.export(f + ".stl"); print(f, m.is_watertight, np.round(m.extents, 1))
trimesh.Scene({"base": base_print, "drawer": drawer_print}).export("nfc-drawer-test.3mf")
# section picture (cut across the channel)
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(8, 2.5))
for m, col in [(base, "#888"), (drawer, "#e44")]:
    sec = m.section(plane_origin=[5, 0, 0], plane_normal=[1, 0, 0])
    p, _ = sec.to_2D(to_2D=[[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 0, -5], [0, 0, 0, 1]])
    for poly in p.polygons_full: ax.fill(*poly.exterior.xy, color=col)
ax.set_aspect("equal"); ax.set_title("v3 cross-section: grey base (prints this way up), red drawer"); fig.savefig("drawer_section.png", dpi=110, bbox_inches="tight")
