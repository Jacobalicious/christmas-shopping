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
- base/make_drawer.py v4: `python make_drawer.py <diameter>` -> nfc_drawer_base_<D>mm.stl + nfc_drawer.stl + nfc-drawer-test.3mf.
  Base = same width as the figurine's stand (Jacob wants that), min ~39mm for a 25mm tag. 5mm thick, prints RIGHT SIDE UP,
  no supports (straight-then-45deg drawer sides, round back end, bridge roof with 0.6mm sag gap). Clearance 0.45 / 0.30 back half.
  v1 (bridge sag) and v2 (0.12 clearance) failed to slide. v4 40mm untested.
  Jacob chose BIGGER FIGURES so stands reach ~40mm: Henry ~71mm tall, Makenna ~74mm, Jaden ~98mm (stand/height 0.56/0.54/0.41).
  Jacob's printer is "Puppy"; Studio defaulted to P1S preset -> make him pick Puppy's model before slicing.
  Jacob doesn't want a pull tab sticking out.
- Advised Jacob: no snap-together colour parts (AI mesh is one blob, parts too tiny); use 4-colour AMS

## In progress
- Dad (dad-x1c-6cm) SENT to "Bambu Lab Right" 2026-12-11 ~9:35pm, 9h35. Mapping black->B3, grey->A2, red->A3, peach->A4.
  Jacob to check first layers (B3 black feeding OK).
- Mom / Ben: Jacob finding better photos (Jaden done). Waiting on fit-test result for base pocket size.

## Next
0. NEW APPROACH (Jacob chose): base/make_embed.py -> nfc_embed_base_40mm.stl, 3mm thick, tag sealed in a pocket
   (floor 0.6, pocket 0.6, 26mm). Add PAUSE in Studio at layer 1.4mm, drop tag in, resume. No bridges/supports.
   Drawer (make_drawer.py v5) fit + thumb grooves worked, but its mid-air slot roof always prints messy -> dropped.
1. 3D the picked images (see workflow below), show Jacob front screenshot, check limbs + skin/hair colours
2. Still open gift: Max. Succulent pot is for Jacob himself
3. Jaden keyboard fidget needs 3 keyboard switches (Amazon B0FM88HSCL) + bases model 2305154
4. Fill card.html CARDS messages; NFC tags (B075CFXY8V fast / B087M9FLM4 cheap)
5. Jacob asked where to get prints made locally - needs his town to give specifics
6. Backup idea (not started): custom PCB gift (light-up figure base or PCB ornament); order by ~Dec 14 for Xmas

## Must know
- Printers (Bambu Studio on PC, Device tab dropdown): "Puppy" = P1S, no AMS (don't use for colour). "ECE Capstone Bambu 1" = X1C:
  Dad job there hit "Unable to feed filament into extruder" (A1 and B4 both) -> likely jam in toolhead; job left paused, may need Stop.
  "Bambu Lab Right" = newest, 3 AMS units. Studio blocks PLA prints from slots labelled ABS: relabel slot first.
- In Studio Device tab, clicking a slot tile STARTS A FILAMENT LOAD; use the small pencil icon to edit the slot.
- CLI time estimates are wrong; trust GUI slice (Dad 6cm = 9h35, 113g purge, 315 colour changes).
- MAX 4 COLOURS per print (Jacob, 2026-12-11). Re-export 6/8-colour 3MFs (makenna, jaden, pink-shark) at 4.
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
