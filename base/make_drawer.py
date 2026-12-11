# NFC figure base with a slide-in drawer from the side. Run: python make_drawer.py
# Outputs: nfc_drawer_base_60mm.stl, nfc_drawer.stl (print flat, pocket up)
import trimesh, numpy as np
from trimesh.creation import cylinder, box
S = 128
D, H, CH = 60.0, 9.0, 1.2         # base size + top edge chamfer
TAG = 25.6                        # 25 mm round NFC sticker pocket
W, SH, Z0 = 27.6, 2.4, 4.6        # slot width / height / floor height (top 2 mm above the tag)
FW, FH, FX = 32.0, 3.6, 26.0      # drawer front face: width, height, starts at x=FX
CLR = 0.2                         # clearance each side

def cyl(r, h, z0=0):
    c = cylinder(radius=r, height=h, sections=S); c.apply_translation([0, 0, z0 + h/2]); return c
def bx(x0, x1, y, z0, z1):
    b = box([x1-x0, y, z1-z0]); b.apply_translation([(x0+x1)/2, 0, (z0+z1)/2]); return b

rings = [cyl(D/2 - CH*(i+1)/6, CH/6, H - CH + CH*i/6) for i in range(6)]
outer = trimesh.boolean.union([cyl(D/2, H - CH)] + rings)

slot = bx(-TAG/2 - 1.5, D, W, Z0, Z0 + SH)
face = bx(FX, D, FW, Z0, Z0 + FH)
base = trimesh.boolean.difference([outer, slot, face])

# drawer: tray + front face cut to the round outline so it sits flush
tray = bx(-TAG/2 - 1.0, FX + 0.5, W - 2*CLR, 0, SH - 0.3)
front = trimesh.boolean.intersection([bx(FX + CLR, D, FW - 2*CLR, 0, FH - CLR), 
                                      outer.copy().apply_translation([0, 0, -Z0])])
drawer = trimesh.boolean.union([tray, front])
pocket = cyl(TAG/2, 1.0, SH - 0.3 - 0.8)
grip = bx(D/2 - 1.2, D, 12, FH - CLR - 0.8, FH)       # finger notch on the face top
drawer = trimesh.boolean.difference([drawer, pocket, grip])

for m, f in [(base, "nfc_drawer_base_60mm"), (drawer, "nfc_drawer")]:
    m.export(f + ".stl"); print(f, m.is_watertight, np.round(m.extents, 1))

# preview: drawer half pulled out
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
fig = plt.figure(figsize=(8, 5)); ax = fig.add_subplot(projection="3d")
d2 = drawer.copy(); d2.apply_translation([18, 0, Z0])
for m, c in [(base, "#9ec5e8"), (d2, "#f2a65a")]:
    import matplotlib.colors as mc; base_c = np.array(mc.to_rgb(c))
    li = np.clip(m.face_normals @ np.array([0.4, -0.5, 0.75]), 0, 1)[:, None]*0.6 + 0.4
    ax.add_collection3d(Poly3DCollection(m.triangles, facecolors=base_c*li, edgecolors="none"))
ax.set_xlim(-32, 50); ax.set_ylim(-41, 41); ax.set_zlim(-20, 30); ax.view_init(28, -55); ax.set_axis_off()
plt.savefig("drawer_preview.png", dpi=110, bbox_inches="tight")
