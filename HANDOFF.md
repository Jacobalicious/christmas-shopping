## Done
- index.html gift planner (localStorage); card.html NFC tap-to-open card (CARDS object, tag holds card.html#key); PICKS.md gifts per person
- Aimia figurine 3MFs in private/ (git-ignored): dad-moto, henry, makenna, jaden, ben, oriana (multi-colour), pink-shark (FOR JACOB HIMSELF, never publish)
- NFC tools: tools/add_nfc_pocket.py in out <stand_mm> (scales so the figure's own stand = stand_mm, 26mm pocket z0.6-2.2, needs PAUSE),
  then rezip it: regex-remove ' paint_color="..."' in 3D/*.model, insert <metadata key="support_on_build_plate_only" value="1"/>
  after the first <object id=..> in Metadata/model_settings.config (~10 lines python).
  tools/add_nfc_plinth.py in out <fig_height_mm> [len wid thick] [slot] -> adds a base under the figure, paint stripped, pocket.
  NEW 'slot' arg: open channel from pocket out the +y edge, tag slides in AFTER printing, no pause (Jacob struggled inserting tags at the pause).
- Paint guide viewer: tools/make_paint_viewer.py private/x.3mf private/x-paint.html "Name" 0.3 ["names"]. Made for dad, makenna, jaden, ben, oriana.
- Printed/sent: Henry (71mm), Dad, Makenna (66mm, sent).
- Ready files (all ~70mm tall, Jacob wants all the same size): private/ben-nfc-70mm-1col.3mf, oriana-nfc-70mm-1col.3mf (own stands, pocket = pause
  version), jaden-nfc-70mm-slot.3mf (67mm + 3.6mm 42mm round base with back slot). Old 92mm Jaden file deleted.

## In progress
- Jacob rejected slot+plug (tag could fall out, no glue). His idea = pause when the hole is ~1/4 roofed: add_nfc_plinth.py ... lip
  -> private/jaden-nfc-70mm-lip.3mf (hole z0.6-2.8 at front, pocket runs 6mm back under 0.6mm lip). Diagram private/jaden-lip-diagram.png.
- Oriana LIP: private/oriana-nfc-70mm-lip.3mf sliced+saved in 2nd Studio window, pause 3.00mm, 1h34m 26g. SENT to Puppy 2026-12-21 11:07. Ben printed.
  Her glasses are a raised frame (eyes show through), fine in one colour.
- Ben LIP: private/ben-nfc-70mm-lip.3mf (67+3.6, 42mm base) sliced+saved in Studio, same settings, pause 3.00mm, 1h7m 22g. SENT to Puppy 2026-12-21.
- Jaden LIP sliced in Studio (window 'jaden-nfc-70mm-lip'), P1S, white PLA, walls 4, tree build-plate-only, pause layer 15 (3.00mm).
  1h6m, 21.4g. Lip bridge crescent seen at 2.40mm, behind figure, no supports in hole. Waiting on Jacob to Send to Puppy.
  Other Studio window '* jaden-nfc-40mm-1col' (old 92mm) must NOT be sent. Puppy is a device, not a preset (pick it at Send).

## Next
1. After Jacob sees Jaden's slot: if he likes it, remake Ben/Oriana as slot versions (add_nfc_plinth.py ben.3mf ... 67 42 42 slot, or add slot to pocket tool).
   Then slice Ben + Oriana; Jacob clicks Send.
2. Mom + Max: 4 chibi options each in private/mom-max/ (mom-1..4.png, max-1..4.png, *-options.jpg; numbers = left to right in Aimia grid).
   Waiting on Jacob's picks (max1.jpg assumed to be Max) -> Aimia 3D (~30 credits each) -> add_nfc_plinth.py ... lip, ~70mm.
3. Jaden keyboard fidget needs 3 switches (Amazon B0FM88HSCL) + bases model 2305154.
4. Gift boxes: PAPER from Amazon, not printed. Offered B0DK1QNDXH red glitter / B0BGXHH7JB gold (4.75x4.75x3.53in, fits 70mm fig), B0DXF726R5 white 3x3x4.
5. Fill card.html CARDS messages; NFC tags (B075CFXY8V fast / B087M9FLM4 cheap).

## Must know
- Jacob's taste for figurines: NO teeth in smiles (scary), not too realistic, no props/backpacks, big head chunky simple chibi. Likeness matters:
  Ben's winner came from a "3D caricature keeping real face structure" prompt, then img2img "cuter, fix smile, chibi head ~40%".
- Aimia: 160 credits left. "Use this image" = img2img in-page (check reference count is 1/10). Generate/3D clicks are sometimes permission-blocked
  for the screen helper: set it up and ask Jacob to click. 3MF exports land in Downloads with generic names: move + rename.
- Screen helper must type only the file name in upload/open dialogs (full paths drop chars). Check Jacob isn't gaming/using the app first.
- base/nfc_embed_base_40mm.3mf is untracked, origin unknown, leave it.
- Printers: "Puppy" = P1S, no AMS (one-colour). "Bambu Lab Right" = X1C 3 AMS. "ECE Capstone Bambu 1" = X1C (had feed jam).
- Studio GUI ignores CLI-sliced settings/pause: set values (and Add Pause if pocket version) in the GUI, slice, Jacob sends.
- Pause version check: layer 10 (2.00mm) red "Top surface" in stand centre = pocket floor (good); "Unsupported overhang" = pocket roof (expected).
- Studio sometimes minimized: restore via user32 ShowWindow(handle,9). Device tab slot tile click STARTS a filament load (use pencil icon).
- Before opening a file in Studio, check the open project for Jacob's unsaved work.
- Viewer screenshots: headless Chrome --enable-unsafe-swiftshader --use-angle=swiftshader --window-size=600,800 ?nospin.
- Mid-air (bridge) features print messy for Jacob; avoid on visible parts.
- private/ is git-ignored: NEVER commit or push (repo is public). Never buy anything; give Amazon links (amz.py).
- MakerWorld blocks the hidden browser; use the screen helper. GitHub Pages not on (Jacob must run the gh api pages command).
- CLI slicing (if needed): profiles must be FLATTENED (tools/flatten_profile.py); pause = Metadata/custom_gcode_per_layer.xml top_z="2.2" type="1".
