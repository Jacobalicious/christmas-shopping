## Done
- index.html gift planner (localStorage); card.html NFC tap-to-open card (CARDS object, tag holds card.html#key); PICKS.md gifts per person
- Aimia figurine 3MFs in private/ (git-ignored): dad-moto, henry, makenna, jaden (8 colours), pink-shark (FOR JACOB HIMSELF, never publish)
- NFC tag pocket recipe works (Henry printed): tools/add_nfc_pocket.py in.3mf out.3mf 40 -> 40mm stand, 26mm pocket z0.6-2.2 as negative part,
  now centred on the stand footprint. Then strip paint_color + add object metadata support_on_build_plate_only=1 (inline python, see git log).
  Bike-type figures with no stand: tools/add_nfc_plinth.py (Dad).
- Paint guide viewer: python tools/make_paint_viewer.py private/x.3mf private/x-paint.html "Name" 0.3 "Name1,Name2,..." (names in filament order)
  -> one HTML (three.js CDN, model embedded), spin/zoom, tap a colour to show only where it goes. Made: dad-, makenna-, jaden-paint.html (+ .png).
- Dad NFC (one colour) sent to Puppy 12-14. Makenna NFC sliced (1h29, 25g); Jacob clicked Send himself (screen-helper Send click was permission-denied).

## In progress
- JADEN NFC: private/jaden-nfc-40mm-1col.3mf built (92mm tall, 40mm stand), NOT sliced yet.
  Blocked: Bambu Studio has Jacob's unsaved "mini-kit" project open and Puppy was printing it (73% on 12-18).
  Asked Jacob: save mini-kit or discard? Wait for his answer, then screen helper: Open Project jaden file -> Adapt Settings ->
  P1S 0.4, one filament (PLA Basic white), walls 4, tree(auto) support, build plate only, top Z 0.3, XY 0.5 -> Slice ->
  right-click slider at layer 11 (2.20mm) "Add Pause" (shows as Pause M400 U1 at layer 10 / 2.00mm = correct) -> report time/grams. Jacob clicks Send.

## Next
1. Mom / Ben: Jacob finding better photos -> Aimia -> NFC version like above.
2. Open gift: Max. Jaden keyboard fidget needs 3 switches (Amazon B0FM88HSCL) + bases model 2305154.
3. Fill card.html CARDS messages; NFC tags (B075CFXY8V fast / B087M9FLM4 cheap).

## Must know
- Printers: "Puppy" = P1S, no AMS (one-colour prints). "Bambu Lab Right" = X1C with 3 AMS. "ECE Capstone Bambu 1" = X1C (had feed jam).
- Studio GUI ignores CLI-sliced 3MF settings and pause: always set values + Add Pause in the GUI, then slice + send.
- Pocket check in Preview: at layer 10 (2.00mm) the stand centre shows red "Top surface" = the pocket floor seen through the open pocket (good).
  "Unsupported overhang" warning = pocket roof, expected. Tree supports inside the pocket roofed it once -> support_on_build_plate_only=1.
- Studio sometimes sits minimized: restore via user32 ShowWindow(handle,9). Device tab: clicking a slot tile STARTS a filament load (use pencil icon).
- Before opening a file in Studio, check what project is open; Jacob may have his own unsaved work there.
- Clicking Send/Print may be permission-blocked for the screen helper: ask Jacob to click it.
- Viewer screenshots: headless Chrome --enable-unsafe-swiftshader --use-angle=swiftshader; window width >=500 (narrower gets cropped). ?nospin&only=N url params.
- Mid-air (bridge) features print messy for Jacob; avoid. Jacob's style: big head, chunky, simple.
- Aimia workflow (screen helper in Jacob's Chrome): Image mode, upload photo, prompt, Generate (26 credits), show Jacob the 4, his pick ->
  "Use for 3D generation" Meshy Textured 4K Adaptive (24 credits) -> 3MF export. Meshy can invent extra limbs: check all sides.
- private/ is git-ignored: NEVER commit or push (repo is public). Never buy anything; give Jacob Amazon links (amz.py).
- MakerWorld blocks the hidden browser; use the screen helper. GitHub Pages not on (Jacob must run the gh api pages command).
- CLI slicing (if needed): profiles must be FLATTENED (tools/flatten_profile.py); pause = Metadata/custom_gcode_per_layer.xml top_z="2.2" type="1".
