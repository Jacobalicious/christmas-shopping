# Shaded raytraced preview of the drawer + base. Run: python render_preview.py [base_stl]
import sys, trimesh, numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
b = trimesh.load(sys.argv[1] if len(sys.argv) > 1 else "nfc_drawer_base_40mm.stl"); d = trimesh.load("nfc_drawer.stl")
def render(parts, el, az, N=320, span=48, ctr=(0, 0, 0)):
    meshes = [m for m, _ in parts]; cols = np.array([matplotlib.colors.to_rgb(c) for _, c in parts])
    allm = trimesh.util.concatenate(meshes); owner = np.concatenate([[i]*len(m.faces) for i, m in enumerate(meshes)])
    e, a = np.radians(el), np.radians(az)
    dv = -np.array([np.cos(e)*np.cos(a), np.cos(e)*np.sin(a), np.sin(e)])
    r = np.cross(dv, [0, 0, 1.0]); r /= np.linalg.norm(r); u = np.cross(r, dv)
    g = np.linspace(-span/2, span/2, N); X, Y = np.meshgrid(g, -g)
    org = np.array(ctr) - dv*100 + X.reshape(-1, 1)*r + Y.reshape(-1, 1)*u
    I = trimesh.ray.ray_triangle.RayMeshIntersector(allm)
    _, ri, ti = I.intersects_location(org, np.tile(dv, (len(org), 1)), multiple_hits=False)
    img = np.ones((N*N, 3)); L = -dv*0.6 + u*0.5 + r*0.3; L /= np.linalg.norm(L)
    img[ri] = cols[owner[ti]] * (0.3 + 0.7*np.abs(allm.face_normals[ti] @ L))[:, None]
    return img.reshape(N, N, 3)
fig, ax = plt.subplots(1, 3, figsize=(13, 4.6))
v = [("Drawer underside: thumb grooves", [(d, "#e05050")], -55, 200, (3, 0, 0), 46),
     ("Base underside, drawer half out", [(b, "#8fa3a8"), (d.copy().apply_translation([16, 0, 0]), "#e05050")], -50, 200, (8, 0, 0), 60),
     ("Drawer top: tag pocket", [(d, "#e05050")], 55, 200, (3, 0, 0), 46)]
for k, (t, p, el, az, c, s) in enumerate(v):
    ax[k].imshow(render(p, el, az, ctr=c, span=s)); ax[k].set_title(t); ax[k].axis("off")
fig.savefig("v5_preview.png", dpi=90, bbox_inches="tight")
