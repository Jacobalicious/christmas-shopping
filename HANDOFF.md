## Done
- index.html: gift planner (ideas, people, budget, NFC tickbox), localStorage
- card.html: NFC tap-to-open card; messages in CARDS object, tag holds card.html#key
- PICKS.md: store/MakerWorld gifts chosen per person
- Photo figurines made in Aimia, 3MF copies in private/ (originals in ~/Downloads):
  - dad-moto.3mf: Dad on red motorcycle, 4 colours
  - pink-shark.3mf: pink anime girl hugging shark, FOR JACOB HIMSELF (sketchtenou art, never publish).
    6 colours: in Bambu map dark red + slate + black to one black spool
  - makenna.3mf (girl.jpg): 8-colour export so skin != hair. Map light blue+berry->navy, cyan->cream, rose-brown->peach
  - henry.3mf (kid.jpg): 4 colours
  - jaden.3mf: image #4, 8 colours, looks fine from front (572 credits left)
- base/: make_base.py -> nfc_base_60mm.stl (60x6mm, 25.6mm tag pocket underneath w/ thumb notch)
  + nfc_fit_test.stl (1 dot pocket 25.3, 2 dots 25.6, 1.2mm deep). Jacob printing the test.
- Advised Jacob: no snap-together colour parts (AI mesh is one blob, parts too tiny); use 4-colour AMS

## In progress
- Mom / Ben: Jacob finding better photos (Jaden done). Waiting on fit-test result for base pocket size.

## Next
1. 3D the picked images (see workflow below), show Jacob front screenshot, check limbs + skin/hair colours
2. Still open gift: Max. Succulent pot is for Jacob himself
3. Jaden keyboard fidget needs 3 keyboard switches (Amazon B0FM88HSCL) + bases model 2305154
4. Fill card.html CARDS messages; NFC tags (B075CFXY8V fast / B087M9FLM4 cheap)
5. Jacob asked where to get prints made locally - needs his town to give specifics
6. Backup idea (not started): custom PCB gift (light-up figure base or PCB ornament); order by ~Dec 14 for Xmas

## Must know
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
