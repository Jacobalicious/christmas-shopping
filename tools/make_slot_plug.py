# Press-fit plug for the 'slot' NFC base (add_nfc_plinth.py ... slot): push it into the back slot after the tag, no glue.
# Run: python make_slot_plug.py out.stl [base_diameter=42] [width=25.9] [thick=1.4]
# Outer face is curved to sit flush with a round base. Print flat, same plate as the figure.
import sys, math, struct
out = sys.argv[1]
D, W, T = [float(a) for a in (sys.argv[2:] + ['42', '25.9', '1.4'][len(sys.argv[2:]):])]
R, Y0, hw = D / 2, 13.6, W / 2            # inner end just outside the 26mm pocket
a0, a1 = math.acos(hw/R), math.pi - math.acos(hw/R)
outline = [(-hw, Y0), (hw, Y0)] + [(R*math.cos(a0 + (a1-a0)*i/40), R*math.sin(a0 + (a1-a0)*i/40)) for i in range(41)]
n = len(outline); cxy = (0, (Y0 + R) / 2)
tris = []
for i in range(n):
    j = (i + 1) % n
    (x0, y0), (x1, y1) = outline[i], outline[j]
    tris += [((cxy[0], cxy[1], 0), (x1, y1, 0), (x0, y0, 0)), ((cxy[0], cxy[1], T), (x0, y0, T), (x1, y1, T)),
             ((x0, y0, 0), (x1, y1, 0), (x1, y1, T)), ((x0, y0, 0), (x1, y1, T), (x0, y0, T))]
with open(out, 'wb') as f:
    f.write(b'\0' * 80 + struct.pack('<I', len(tris)))
    for t in tris:
        f.write(struct.pack('<3f', 0, 0, 0) + b''.join(struct.pack('<3f', *p) for p in t) + b'\0\0')
print(f'plug {W} wide x {T} thick, {R - Y0:.1f} mm long at centre, {len(tris)} tris -> {out}')
