## Done
- index.html gift planner (localStorage); card.html NFC tap-to-open card (CARDS object, tag holds card.html#key); PICKS.md gifts per person
- Aimia figurine 3MFs in private/ (git-ignored): dad-moto, henry, makenna, jaden, ben, oriana (multi-colour), pink-shark (FOR JACOB HIMSELF, never publish)
- NFC tools: tools/add_nfc_pocket.py in out <stand_mm> (scales so the figure's own stand = stand_mm, 26mm pocket z0.6-2.2, needs PAUSE),
  then rezip it: regex-remove ' paint_color="..."' in 3D/*.model, insert <metadata key="support_on_build_plate_only" value="1"/>
  after the first <object id=..> in Metadata/model_settings.config (~10 lines python).
  tools/add_nfc_plinth.py in out <fig_height_mm> [len wid thick] [lip|slot] -> adds a base under the figure, paint stripped, pocket.
- Paint guide viewer: tools/make_paint_viewer.py private/x.3mf private/x-paint.html "Name" 0.3 ["names"]. Made for dad, makenna, jaden, ben, oriana.
- Printed/sent: Henry (71mm), Dad, Makenna (66mm, sent).
- Ready files (all ~70mm tall, Jacob wants all the same size): private/{ben,oriana,jaden}-nfc-70mm-lip.3mf
- 3D viewers for Ben, Jaden, Oriana re-sent to Jacob 12-21 (private/*-paint.html, need internet for three.js; no NFC base on them).
- NFC base style settled: 'lip' (pause when hole is ~1/4 roofed). Slot+plug rejected (tag could fall out).
- Snowball Clash (game/) full loop, LIVE https://jacobalicious.github.io/christmas-shopping/game/#ben (Pages serves master; push = update).
  #name in the link = who you are (NFC tag); no name = pick. Save per person: localStorage snowclash-<name>.
  Story -> build own fort -> attack 8 rivals (easy/medium/hard) -> XP -> presents (upgrades) -> beaten rival attacks YOUR fort ("Defend!", computer-aimed).
  Always sideways (upright phone: page is turned 90deg, pt() maps touches). Fort far away: swipe / "See the fort", pulling zooms out to show both.
  Files: game.js = throwing, forts, camera, HUD; fort.js = home, builder, upgrades, rival aim. `python tools/build_game.py` packs private/snowball-clash.html.

## In progress
- XP + presents BUILT and pushed 12-22 (cookies and shop are gone, don't bring back). LIVE, all tests passed, no half-finished code. Waiting for Jacob's test;
  asked him: is opening a present exciting enough, are ice forts too weak in Defend.
  XP every game -> bar -> present (first after game 1, then 150 XP, ~2 games) -> tap 3x -> random upgrade. All in fort.js "XP and presents":
  need() = XP per present, RARE = odds 60/30/10, prizes() = what can be inside (never a dud; ~25 presents until everything is maxed).
  save.mats = wood/brick to put on a box (comes back when taken away), save.extra = extra rooms/walls/snowmen. oldSave() converts old saves.
  Attack stars: buried, all snowmen, buried with a throw left. Defend is lost only if you are buried.
- Snowball Clash: Jacob's first phone test (12-22): flag looked wrong, not clear the cookies need protecting, builder awful.
  All three redone and pushed 12-22, waiting on his retest. New builder = grid of 4x3 boxes: pick Room / Wall / Snowman, tap a glowing box;
  drag you / snowmen between boxes; tap a box = stronger / take away; checklist on the left. Loose posts + planks REJECTED, don't bring back.
  Fort data: save.fort = [{k,c,r,m}] (see top of fort.js), pieces() turns it into real blocks.
  Online family attacks: asked if next, no answer yet. Unanswered: throw feel, difficulty, sound, what Jacob should look like (pink beanie + purple hoodie = guess).
  Win rates 12-22: ready-made ice fort holds 3 in 10 (easy rival) / 1 in 10 (hard), wood ~3 in 4, brick nearly always.
  Tuning: DX (distance), POWER, bossHp in load(), MAT (block strength), plan() rival aim in fort.js.
  Art = game/art.js from tools/make_art.py (sources private/assets-research/x-*). Never hand-draw art, no gradients/glow. Disliked: yellow oval under picked person, point-blank shots.
- Mom + Max: Jacob picked the round-1 ones (mom-3, max-2). 3D made 12-22: private/mom.3mf, max.3mf, print files
  private/{mom,max}-nfc-70mm-lip.3mf (42mm base), viewers private/{mom,max}-paint.html. Mom PRINTED 12-22. Max sent to Puppy
  12-22 (done ~13:13, pauses at layer 15 for the NFC tag).
- Jaden LIP (private/jaden-nfc-70mm-lip.3mf) was sliced in Studio on 12-21 (P1S, white PLA, walls 4, tree build-plate-only, pause layer 15
  = 3.00mm, 1h6m 21g), waiting for Jacob to Send to Puppy; not known if he did. Studio window '* jaden-nfc-40mm-1col' (old 92mm) must NOT be sent.
- Ben + Oriana LIP versions sent to Puppy 12-21 (Ben printed).

## Next
00. Fix whatever Jacob reports from retesting the new tap-to-build fort and XP/presents (feel of dragging, distance, difficulty, sound). Then:
0. Snowball Clash, agreed order: (3) real family raids + revenge/replay via small online
   database (Supabase like car-tracker; NFC link = secret key per person, no login), gift box opening -> message -> game, then (4) monthly
   gifts, seasonal themes, family trophy. Aim: 1-3 + gift box by Christmas.
1. Max: Jacob puts the NFC tag in at the layer 15 pause and resumes; then check the print came out. Mom's 3D viewer was sent to him 12-22.
2. Jaden keyboard fidget needs 3 switches (Amazon B0FM88HSCL) + bases model 2305154.
3. Gift boxes: PAPER from Amazon, not printed. Offered B0DK1QNDXH red glitter / B0BGXHH7JB gold (4.75x4.75x3.53in, fits 70mm fig), B0DXF726R5 white 3x3x4.
4. Gift messages (card.html CARDS, to be merged into the game's gift box opening); NFC tags (B075CFXY8V fast / B087M9FLM4 cheap).

## Must know
- itch.io free downloads work by curl (csrf_token POST to <page>/file/<upload_id>?source=game_download); kenney.nl pages gave no zip link, OpenGameArt has the same packs.
- Game tests (git-ignored): private/shots/b2.py (builder + defend by touch, random forts stand still, makes n-sheet-*.png), b3.py (old saves, home, raid), x1.py (XP, presents), x2.py (present on phone + desktop), bot2.py [defend] (win rates + forts stand still). flow/play/looks/bot.py are for old versions. Beams must not overlap or forts tip.
- Jacob wants an Angry Birds feel (NOT top-down), as addictive and good-looking as possible. Never use Jacob's pink-shark figure in the game. No real photos online.
- Jacob's taste for figurines: NO teeth in smiles (scary), not too realistic, no props/backpacks, big head chunky simple chibi. Likeness matters:
  Ben's winner came from a "3D caricature keeping real face structure" prompt, then img2img "cuter, fix smile, chibi head ~40%".
- Aimia: 70 credits left (4-image run = 26, 3D = 24). Two references work (picked image + face crop); GPT Image slot refused Mom's; Seedream Pro slot goes photo-real.
  "Use this image" = img2img in-page (check reference count is 1/10). Generate/3D clicks are sometimes permission-blocked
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
- MakerWorld blocks the hidden browser; use the screen helper.
- CLI slicing (if needed): profiles must be FLATTENED (tools/flatten_profile.py); pause = Metadata/custom_gcode_per_layer.xml top_z="2.2" type="1".
