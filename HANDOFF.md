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
- BEN + ORIANA (couple, one figurine each, NFC like Henry): photos in private/ben-oriana/. Jacob hates TEETH in smiles (scary) and too-realistic.
  ORIANA DONE: private/oriana.3mf (Aimia generate/308207, 3rd history entry) -> private/oriana-nfc-40mm-1col.3mf (stand+pocket, paint stripped,
  build-plate-only supports). Next: slice in Studio like Jaden, paint viewer.
  BEN: no glasses. Round 2 #3 (generate/308137) -> 'Use this image' no-teeth cartoonier batch (latest on 308137, 366 credits left).
  That batch: better but not Ben. Next try: 3 photo refs (ben2-crop, ben-01-crop, ben-03-crop) + feature prompt = generate/308391 (340cr).
  308391 was WORSE. Ben is: programmer, nerdy, likes game Big Walk (hiking). Nerdy-hiker batch (laptop, </> shirt, backpack, boots)
  from no-teeth #3 = latest batch on 308137 (314cr).
  Nerdy-hiker = WAY WORSE (no props!). Ben has a specific face structure. Caricature-style try (keep real face, from ben-03-crop)
  = generate/308453 (288cr).
  Jacob: caricature #1 LOOKS LIKE HIM (but style meh). Cuter-toy redo of it = latest batch on 308453 (262cr). If none, 3D caricature #1 itself.
  Jacob liked toy batch #4 -> asked cuter smile + proper chibi head: newest batch on 308453 (236cr). Generate click is permission-blocked
  for screen helper: Jacob clicks it.
  Waiting on Jacob to pick 1-4, then Use for 3D generation (Meshy Textured 4K Adaptive, 24cr) -> 3MF lands in Downloads (move+rename).
- JADEN NFC: sliced in Studio 12-19 (P1S, 1 white PLA, walls 4, tree support build-plate-only, pause layer 11/2.20mm):
  1h32, 34.8g. Waiting on Jacob to clear Puppy's 07FF-8007 filament prompt and click Send. Project not saved.

## Next
1. Mom: Jacob finding better photos -> Aimia -> NFC version like above.
2. Open gift: Max. Jaden keyboard fidget needs 3 switches (Amazon B0FM88HSCL) + bases model 2305154.
3. Fill card.html CARDS messages; NFC tags (B075CFXY8V fast / B087M9FLM4 cheap).

## Must know
- base/nfc_embed_base_40mm.3mf is untracked and was there before this session; origin unknown, left uncommitted.
- Ben/Oriana crops are made with PIL from 03.jpg/05.jpg; screen helper must type only the file name in the upload dialog (full paths drop chars).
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
