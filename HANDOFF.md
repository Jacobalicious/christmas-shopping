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
- Snowball Clash (game/): family snowball game, see In progress.

## In progress
- Snowball Clash is LIVE (last update 12-26: trophies), no half-finished code, all committed, pushed and published. The family is playing it.
  SECRET LINKS (12-26, people cheated by editing #name; Jacob said NO PIN): the tag holds snowball/#<12 random characters>, the server checks it on every call. #name links are dead ('Tap your figure to play!').
  Phone remembers its key (localStorage snowkey), so the plain link works after one tap. Keys: Tower ~/snowball/data/keys.db, copy in private/links.txt. NEVER put them in the repo (public).
  Admin needs its own secret link once per phone (admin.html#key, in private/links.txt); then Copy link / Write tag (Android) / New link (kills the old one) per person. Test: private/shots/keys.py.
  Older tests in private/shots that open #name or call /state without a key need the key now (see keys.py). All tags on figures were rewritten 12-26.
  Own public repo Jacobalicious/snowball = copy of game/. Publish: commit + git push, then `bash tools/push_game.sh`.
  Old christmas-shopping/game/ address still forwards there (no tag uses it any more; without a key it shows the locked screen).
  Admin: snowball/admin.html (also a button on home, only on the admin's phone): everybody's own link, Play (?stay#name, admin phone only, never forwards).
  My tag (game/tag.js): person sets their own link, their secret link then forwards AT ONCE. No Save button, the box saves itself. Android Chrome also writes tags (Web NFC); iPhones can't.
  Admin Reset (two taps) = that person from scratch, tag link stays. Server POST /reset: counts up `resets`, old save kept in table `old`, attacks on them deleted; save.r must match, so phones drop their old save within 6s at home.
  Admin Test games = ./?stay&test=ice-all-4 (start|ice|wood|mix|brick|steel - plain|all - 4|5), TEST in game.js: nothing saved or sent. Check: private/shots/reset.py.
  Server data: data/snow.db (game), data/tags.db (own links), data/keys.db (secret keys); the last two survive resets. Db before secret links: Tower ~/snowball/backup-before-secret-links.db. Older backups on Tower: offered to delete, Jacob has not answered.
  Character lines = FAMILY.say in game/chibi.js. Jacob wants no "I made this" type lines for himself; he picks/swaps lines often.
  4 throws instead of 5 (Jacob, "maybe"); old recordings keep 5 (rec.n). Same bot, buried of 24, 5 -> 4 throws: starter 18->15, ice 9->4, ice all specials 19->8,
  wood all specials 11->4. Offered easier-to-knock-out characters (BOSSHP in game.js); waiting for Jacob to try it.
  Jacob beat every test fort with 4 plain snowballs, so 12-23 "more blocks": ready-made fort (AUTO) 16 -> 28 pieces, bag 14 planks/5 long/14 blocks/3 snowmen
  (older saves get the difference once, save.more), wood/brick limit MOST 6 -> 12, starter forts got a front and back wall (WALLS in game.js).
  Bot now, 4 plain: starter 11-12/24, every built fort 0/24; all specials: starter 23/40, ice 8/40, wood 3/40. Too hard for the family? Take a layer out of AUTO. Forts people already built stay as they were.
  Boomerang: tap = dead straight line back to the slingshot, no gravity.
  Boomerang made weaker again 12-25 (Jacob asked): pow 1.2, thru .76, density .005, speed 32 in special() (was 2.5/.93/.009/36). One good throw breaks ice 2.7/wood 1.6/brick 1.0 pieces (was 3.7/2.8/2.4). Test: private/shots/boomer.py <port> ice (its V list swaps in values by matching the OLD 2.5/.93/.009 line: update that match before reuse). swap.py, lead.py, reset.py, back.py are outdated (secret links / old tray).
  8 snowballs: + Curling Stone (drops, slides), Firecracker (up, 9 sparks rain), Ice Cube (grows 2.5x). Unlock at presents 9, 11, 13 at the latest. Boom Gift explodes the moment it touches the fort.
  New 3 (Stone, Firecracker, Ice Cube) are tuned by pow in special(), sparks in crackle(), and wave() = every block they smash cracks its neighbours (b.wave=[how far, how hard]).
  12-25 weakened (too much), then half back up (Jacob: 'wayy too low'): now stone pow 4.7 thru .95 wave 90/20, cube 4.3/.92/150,31, sparks 1.3/.76/44,4. Bot, 3 of one + 1 plain, buried of 24 ice/brick: Stone 4/0, Firecracker 23/0 (n6_320.py), Ice Cube 12/0.
  Builder 12-25 (Jacob picked these; he did NOT want merging materials): steel (MAT, 2x brick, darkened Kenney metal in make_art.py, at most STEEL=4 in total, from presents, everybody got 1 block once: save.steel),
  tidy tray (material buttons #mats left, 5 shapes, x/30 counter), ROOM=30 pieces per fort without yourself (bigger old forts stay and can be moved around, but nothing new until under 30: jaden, dad, henry, mom, max),
  magnet edges (magnet() in fort.js: side/top/edges/across two pillars, straight pieces only, yellow outline = clicked). Test: private/shots/mag.py 844 390 8981 0. In tests click '#mats [data-m=wood]' before dragging a piece.
  My snowballs screen (loadout() in fort.js; home, attack picker, test games with all snowballs): save.load = the 4 you throw, save.got = HOW MANY you own ('One more ...' presents).
  At most COPIES(i): 3 of each, Boom Gift 2 (3 of them buried the ice fort 24/24 with the bot). A new kind = a line in AMMO + special() + PIC (picture) + TEST got.
  Roof piece (triangle; position = its centre of weight, h/6 below the picture's middle), everybody got 2 ice ones once (save.roofs), wood/brick in presents.
  Builder: build anywhere within REACH=700 of the middle (further can't be hit), swipe snow = look around, hold a piece at the screen edge = scroll. Putting away = only the bottom part of the tray (before: any finger on the tray, so pieces near the snow vanished).
  Cameras follow the width of the fort (ext, mid()). Retry button in an attack (retry()): same fort at once, broken-off attacks are not sent.
  Tests, run them at the same time: weap.py, wide.py phone|desk, retry.py, stress.py <port> "[-1,-1,-1,-1]", bk2.py <folder> <port>, n6.py ice "[4,4,4,4]" <port> (balance with a load). n6 crashed once under load, never again in 500+ games; cause unknown.
  Leaderboard (12-25, live): button on home, stars out of 24. Server tables forts (fort version per person) + stars (best attack, tied to a version). Changing a fort (piece added/removed/moved 25+ units)
  = new version: everybody's stars on it stop counting, attackers get a sign on home + 'New fort!' badge (picker, leaderboard) until they attack it again. save.stars is now a copy of the server's. Test: private/shots/lead.py. Db before: Tower ~/snowball/backup-before-leaderboard.db.
  Server: https://cat.tail50ab6c.ts.net:10000 (Tower ~/snowball, docker, 127.0.0.1:8797, `tailscale funnel --bg --https=10000`; undo: `tailscale funnel --https=10000 off`).
  Home checks for attacks every 6s (server allows 120 calls/min per wifi). Real family data is in it: don't test with writes.
  Live checks from this PC's Chrome need --host-resolver-rules (else "No connection"): private/shots/fwd.py, live.py (ben), live2.py (jacob).
  Reset everyone (now season 3): raise SEASON in game/tag.js AND server/server.py, stop container, move data/snow.db* away, copy server.py to Tower, start, publish.
  Old data: Tower ~/snowball/backup-season1 and 2. 
  Files: game.js = throwing, physics, recording/replays; fort.js = home, builder, XP/presents; net.js = server sync; tag.js = SEASON/SERVER/call() + My tag; server/ = Python + SQLite.
  Fort = loose pieces with real physics, materials from presents (save.bag); presents 1, 3, 5 unlock Triplets, Big One, Boom Gift (save.got). First fort any size, even empty.
  Art = game/art.js from tools/make_art.py. Never hand-draw art, no gradients/glow. Disliked: "Snowballs come from here" sign, trees behind the tray buttons,
  yellow oval under picked person, point-blank shots, box-grid builder, Defend, computer rivals.

  TROPHIES (game/trophy.js, 12-26): TROPHY list = every trophy (need/have/prize), counters in save.tr, won in save.tro, gold presents in save.golds ('leg' = legendary, 1 in 20 presents), clothes/trail in save.look (server sends everybody's as looks).
  Snowballs AMMO 8-12 (dragon, hole, snow, magnet, gold; FREE=8 = never in normal presents, gold = once a day save.goldDay), physics in powers()/morph()/POWERS in game.js. Blocks = materials bouncy, spike, shield, diamond (only shape block, SPECIAL in fort.js).
  Counters started at 0 on 12-26 (stars counted at once). Number 1 for 3 days = server table crown. Shards 1 in 15 presents.
  12-26 retuned after Jacob's test (hole 'way too powerful', gold 'no more than a regular', magnet 'goes towards the metal'):
  hole reach 380->300, pull 4.5->3.2, bang 90->55 (one well-placed hole buried 40% before, now about 8%); gold is strong without a tap and blows up on first touch (goldBang), tap = faster;
  magnet hangs still, pulls ALL steel out through everything and flies off with it (o.held, s.load, s.lift). Jacob: ONLY works on steel (no steel = fizzles, 'No steel!') and the person can't get hurt during a magnet throw (safe).
  Bot, 1 of it + 3 plain, buried ice/brick: Dragon 12/4 of 20, Gold 12/0 of 16, Hole 1/0 of 16, Avalanche 7/0 of 20. One ball by tap distance: private/shots/hole.py <port> <ball> <forts> "[150,30]" "{}" 20 "[.4,.8]". Balance test: private/shots/n8.py <fort,..> "[8,0,0,0]" <port> 20 "{gold:[..]}" (last = other POWERS).
  Tests: tro.py <port> (whole flow + server), pow.py <port> <ball> <fort> (pictures + replay the same), small12.py (small phones), stress.py (all passed 12-26; tro.py uses port and port+1, never run two at once). Db before: Tower ~/snowball/backup-before-trophies.db, server-before-trophies.py.

- Mom + Max: Jacob picked the round-1 ones (mom-3, max-2). 3D made 12-22: private/mom.3mf, max.3mf, print files
  private/{mom,max}-nfc-70mm-lip.3mf (42mm base), viewers private/{mom,max}-paint.html. Mom PRINTED 12-22. Max sent to Puppy
  12-22 (done ~13:13, pauses at layer 15 for the NFC tag).
- Jaden LIP (private/jaden-nfc-70mm-lip.3mf) was sliced in Studio on 12-21 (P1S, white PLA, walls 4, tree build-plate-only, pause layer 15
  = 3.00mm, 1h6m 21g), waiting for Jacob to Send to Puppy; not known if he did. Studio window '* jaden-nfc-40mm-1col' (old 92mm) must NOT be sent.

## Next
000000. TROPHIES went live 12-26 (Jacob asked for "a lot harder to get" stuff, all of the list built). Waiting for his test: Admin > Test games > Trophy blocks with all snowballs, and the Trophies button on home. Everyone must reload the game first.
  Black Hole, Gold and Magnet were changed 12-26 after his first test: waiting for his verdict, then tune one at a time in POWERS (game.js).
00000. Everything asked for is published; nothing half-finished. Waiting for Jacob's test, then tune:
  - My fort: does snapping click too easily or not enough (R in magnet(), fort.js)? Two upright planks + a long plank across should line up by itself.
  - Admin > Test games: steel fort is meant to be nearly impossible (bot: 0/24).
  - Phones with the game still open must reload, or steel pieces are missing in forts they attack.
  - Cancel a throw (12-25, live): pull back to the slingshot and let go (under NOTHROW=34, the dots vanish), or Esc. Jacob did NOT want a Cancel button; Retry = circle arrow only. Test: private/shots/nope.py 568 320 9031.
  - New snowballs: he said too strong, then 'wayy too low', now in between. Waiting for his verdict; then change ONE weapon at a time, in small steps (Firecracker on ice is very sensitive: sparks pow .75 = 9/24, 1.1 = 18/24, 1.3 = 23/24).
  - Boomerang: weak enough now? Not known if 'wayy too low' also meant this one; it was left alone and he was told.
  - If he reports a freeze: suspect the Ice Cube (n6 crash above; 280 stress games since, no crash).
0000. Jacob taps a figure > My tag: it should load without an error (last change of 12-26, only tested by script). If a link leaks: Admin > New link, then rewrite that tag.
000. Jacob tests the leaderboard: somebody he has beaten moves a block in My fort > Done!, within ~10s his home shows the sign, stars on them go to 0, yellow tag in the attack picker. Phones with the game open must reload first.
00. Wait for Jacob's verdict on the bigger forts with 4 shots (Admin > Test games), then fix what he reports (Reset, new link, My tag).
0. (Offered 12-22, Jacob has not said go yet) Snowball Clash: gift box opening -> message -> game, then monthly gifts, seasonal themes, family trophy.
1. Max: Jacob puts the NFC tag in at the layer 15 pause and resumes; then check the print came out. Mom's and Max's 3D viewers were sent to him.
2. Jaden keyboard fidget needs 3 switches (Amazon B0FM88HSCL) + bases model 2305154.
3. Gift boxes: PAPER from Amazon, not printed. Offered B0DK1QNDXH red glitter / B0BGXHH7JB gold (4.75x4.75x3.53in, fits 70mm fig), B0DXF726R5 white 3x3x4.
4. Gift messages (card.html CARDS, to be merged into the game's gift box opening); NFC tags (B075CFXY8V fast / B087M9FLM4 cheap).

## Must know
- Side question from Jacob about the Tower: notes and open questions in private/tower-notes.md (keep them out of this public repo).
- Server deploy: copy server.py over Tower ~/snowball/server.py in place (it is a mounted file), `docker restart snowball`; server first, then push_game.sh. A new screen's state name must be in the list in update() in game.js, else the physics runs without a world.
- Game tests: private/shots/tag.py jacob|ben, admin.py, swap.py, old5.py have their own ports: run them at the same time. n5.py <forts> "[1,0,0,0]" <port> = balance bot. hair.py <out.png> draws characters big.
- Secret links tests: private/shots/keys.py (local, 48 checks, ~1 min), livekeys.py (live, read-only). XP going down on somebody is normal: it rolls over at each present.
- itch.io free downloads work by curl (csrf_token POST to <page>/file/<upload_id>?source=game_download); kenney.nl pages gave no zip link, OpenGameArt has the same packs.
- Game tests (git-ignored), run from project root: private/shots/fresh.py (first join, reset; its 'empty Done' step is outdated, empty forts are allowed now), small.py (tiny fort, attack shows up), swap.py (swap, presents), inc.py (builder pictures), lab.py (picker on a phone), private/shots/n1.py a (builder) / b (attack, server, replay), n2.py ice,wood,mix,start (balance), n4.py (forts stand still). Never set body.id (Matter uses it; ours is .no).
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
