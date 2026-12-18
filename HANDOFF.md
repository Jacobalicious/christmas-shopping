## Done
- index.html: gift planner (ideas, people, budget, NFC tickbox), localStorage
- card.html: NFC tap-to-open card; messages in CARDS object, tag holds card.html#key
- PICKS.md: store/MakerWorld gifts chosen per person
- Photo figurines made in Aimia, 3MF copies in private/ (originals in ~/Downloads):
  - dad-moto.3mf: Dad on red motorcycle, 4 colours. X1C files: private/dad-x1c-6cm.3mf / -7cm
    (also laptop Desktop), 0.28 Extra Draft, tree supports + 5mm brim (only tyres touch bed). Real time 9h35. NOT printed yet.
  - pink-shark.3mf: pink anime girl hugging shark, FOR JACOB HIMSELF (sketchtenou art, never publish).
    6 colours: in Bambu map dark red + slate + black to one black spool
  - makenna.3mf (girl.jpg): 8-colour export so skin != hair. Map light blue+berry->navy, cyan->cream, rose-brown->peach
  - henry.3mf (kid.jpg): 4 colours
  - jaden.3mf: image #4, 8 colours, looks fine from front (572 credits left)
- base/make_base.py: screw-cap NFC base. nfc_base_60mm.stl (60x9mm, threaded hole underneath),
  nfc_cap.stl (40mm flange + M32ish plug, tag pocket on top, coin slot), nfc_test_ring.stl (quick thread test).
  Thread pitch 3, depth 1.2, clearance 0.35 radial (tune CLEAR if tight/loose). Jacob printing test ring + cap.
- base/make_drawer.py v5 (drawer slides in under base): fit + thumb grooves worked, but its mid-air slot roof prints messy -> retired.
  Base must match figurine stand width (~40mm, min ~39 for 25mm tag). Jacob chose BIGGER FIGURES to reach that.
  base/render_preview.py = raytraced preview picture helper.
  Jacob's printer is "Puppy"; Studio defaulted to P1S preset -> make him pick Puppy's model before slicing.
  Jacob doesn't want a pull tab sticking out.
- Advised Jacob: no snap-together colour parts (AI mesh is one blob, parts too tiny); use 4-colour AMS

- Paint guide viewer: tools/make_paint_viewer.py <painted.3mf> private/<name>-paint.html "Name" -> one HTML (three.js CDN, model embedded),
  spin/zoom, tap a colour to see only where it goes. private/dad-paint.html made from dad-moto.3mf.

## In progress
- Dad (dad-x1c-6cm) SENT to "Bambu Lab Right" 2026-12-11 ~9:35pm, 9h35. Mapping black->B3, grey->A2, red->A3, peach->A4.
  Jacob to check first layers (B3 black feeding OK).
- Mom / Ben: Jacob finding better photos (Jaden done). Waiting on fit-test result for base pocket size.

## Next
- JADEN NFC: private/jaden-nfc-40mm-1col.3mf ready (40mm stand -> 92mm tall, pocket now centred on stand). Paint guide private/jaden-paint.html.
  NOT sliced yet: Studio has Jacob's unsaved "mini-kit" project open and Puppy printing it (73% on 12-18). Ask before closing it.
  Makenna send: screen click on Send was permission-denied; Jacob had to click Send himself.
- MAKENNA NFC (one colour, white PLA, Puppy): private/makenna-nfc-40mm-1col.3mf (add_nfc_pocket 40mm stand, 66mm tall, paint stripped,
  support_on_build_plate_only). Sliced in Studio GUI (P1S, walls 4, tree support top z 0.3/xy 0.5, pause 2.20mm) 1h29, 25g; pocket floor visible
  at layer 10. NOT sent; Studio left open unsaved. Paint guide: private/makenna-paint.html. Waiting on Jacob OK to send.
- DAD NFC (one colour, light gray, Puppy): tools/add_nfc_plinth.py puts bike on 70x34x3.6mm stadium base w/ hidden pocket
  + support blocker. private/dad-nfc-60mm-1col.3mf -> private/dad-nfc-p1s-sliced.3mf (CLI, ~1h15 est, 20g, pause before z2.2 = layer 11,
  checked: no support in pocket, private/dad-nfc-check.png). SENT to Puppy 2026-12-14 ~12:45 (GUI slice 1h27, 24.66g, walls 4, support top z 0.3 / xy 0.5 vs Henry's neck+arm snapping). Jacob paints it after (light gray = paint base).
0. NFC embed base (base/make_embed.py -> nfc_embed_base_40mm.stl, 4mm, 26mm pocket 1.6 deep) v3 sent to Puppy 2026-12-13 (v1 0.6 and v2 1.0-deep pockets: nozzle knocked tag out; if v3 fails too, move pocket UNDERNEATH, no pause),
   11.5 min, pause at 2.40mm (layer 12), tag backing peeled + stuck down,: Jacob drops tag in, resumes. Waiting on: does tag read through the base?
   v3 WORKED (tag stayed in). Now: tools/add_nfc_pocket.py adds pocket as negative part inside figure stand (no separate base).
   private/henry-nfc-40mm.3mf built (71mm tall, colours black/tan/cream/peach), pause at first layer above 2.2mm.
   Jacob wanted it on Puppy -> one-colour henry-nfc-40mm-1col.3mf (paint stripped) sent to Puppy, 55 min, pause 2.40mm.
   Fail 1 (pocket roofed): cause = TREE SUPPORTS GREW INSIDE THE POCKET. Fix: object setting support_on_build_plate_only=1.
   private/henry-nfc-p1s-sliced.3mf = CLI-sliced for P1S, pause (M400 U1) before layer 11 (prints to 2.0mm, pocket 0.6-2.0 open,
   verified in gcode + private/henry-pause-check.png), 52 min. SENT to Puppy 2026-12-13 (old job stopped). Overhang warning = pocket roof, expected. Waiting: did tag go in + read through?
   Right = X1C, was busy + "front cover fell off" warning.
1. 3D the picked images (see workflow below), show Jacob front screenshot, check limbs + skin/hair colours
2. Still open gift: Max. Succulent pot is for Jacob himself
3. Jaden keyboard fidget needs 3 keyboard switches (Amazon B0FM88HSCL) + bases model 2305154
4. Fill card.html CARDS messages; NFC tags (B075CFXY8V fast / B087M9FLM4 cheap)
5. Jacob asked where to get prints made locally - needs his town to give specifics
6. Backup idea (not started): custom PCB gift (light-up figure base or PCB ornament); order by ~Dec 14 for Xmas

## Must know
- Studio GUI IGNORES CLI-sliced 3MF: drops embedded gcode, process changes (unless in different_settings_to_system) AND the pause. Set values + Add Pause (Preview slider, layer 11 / 2.20mm) in GUI, then slice+send.
- Bambu Studio on PC sometimes sits minimized (screen helper can't see it): restore via user32 ShowWindow(handle,9) from PowerShell.
- Mid-air (bridge/floating) features print messy for Jacob: avoid them in designs.
- Printers (Bambu Studio on PC, Device tab dropdown): "Puppy" = P1S, no AMS (don't use for colour). "ECE Capstone Bambu 1" = X1C:
  Dad job there hit "Unable to feed filament into extruder" (A1 and B4 both) -> likely jam in toolhead; job left paused, may need Stop.
  "Bambu Lab Right" = newest, 3 AMS units. Studio blocks PLA prints from slots labelled ABS: relabel slot first.
- In Studio Device tab, clicking a slot tile STARTS A FILAMENT LOAD; use the small pencil icon to edit the slot.
- CLI time estimates are wrong; trust GUI slice (Dad 6cm = 9h35, 113g purge, 315 colour changes).
- 4-colour limit LIFTED (Jacob, 2026-12-14): more colours OK now.
- Henry original-texture viewer: makerworld.com/en/makerlab/aimia/generate/193809 (click colour-wheel view button).
- Slicing recipe: tools/scale_3mf.py scales (sets transform) + layer height; then bambu-studio.exe CLI with
  X1C machine json + process json (add enable_support/support_type/brim keys) + 4x PLA Basic X1C, --slice 0 --export-3mf.
- Printer is an X1 Carbon (not A1). Henry: henry-x1c-6cm-thin.3mf = stand trimmed to ~1.5mm (current pick, ~4h45). Also henry-x1c-6cm.3mf / -7cm (0.28 Extra Draft, pre-sliced, ~154 / 179 colour changes) on laptop Desktop. CLI re-target: --load-settings "machine.json;process.json" --load-filaments "f;f;f;f" from Program Files/Bambu Studio/resources/profiles/BBL.
- Laptop: Bambu Studio 2.09.02.65 via winget; task BambuAutoUpdate runs winget upgrade Sun 4am. Open GUI apps there via schtasks /it (ssh alone is invisible).
- Aimia workflow (screen helper in Jacob's Chrome, logged in): new project "+" -> Image mode, upload photo
  via file picker -> prompt -> Generate (26 credits) -> show Jacob zoom of 4 -> his pick ->
  "Use for 3D generation": Meshy, Textured, Mesh Standard, 4K, Adaptive (24 credits) -> 3MF export
  (colour slider, free to redo; preview only updates after Confirm).
- Jacob's style: slightly big head (~1/3 body), chunky, simple, sturdy for small prints. He picks himself.
- Meshy can invent extra legs on hidden parts; check from all sides. Low colour counts merge skin and hair.
- 3D Generate click may hit a permission prompt: ask Jacob, don't work around it.
- private/ is git-ignored: family photos + 3MFs. NEVER commit or push (repo is public)
- GitHub Pages NOT on; Jacob must run:
  gh api -X POST repos/Jacobalicious/christmas-shopping/pages -f "source[branch]=master" -f "source[path]=/"
- MakerWorld blocks the hidden browser; use the screen helper. Never buy anything; Jacob pays himself.
- CLI slicing: system profiles must be FLATTENED (tools/flatten_profile.py) or CLI silently uses generic defaults
  (no pause gcode, generic start gcode). Pause = Metadata/custom_gcode_per_layer.xml, <layer top_z="2.2" type="1" .../> pauses BEFORE that layer.
