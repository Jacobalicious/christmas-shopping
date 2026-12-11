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
- Advised Jacob: no snap-together colour parts (AI mesh is one blob, parts too tiny); use 4-colour AMS

## In progress
- Jaden / Mom / Ben figures. Photos: private/jaden.jpg, mom.jpg, ben.jpg (ben.jpg = man holding a baby;
  asked Jacob whether Ben is the man or the baby - figure includes both).
  4 images each already made (order: 1 GPT Sunburst, 2 Nano Banana, 3 Seedream Pro, 4 Seedream Flash):
  Jaden aimia/generate/194086, Mom 194113, Ben 194140 (Ben #2 has a yellow blob defect).
  WAITING for Jacob's pick per person -> 3D -> export 3MF -> copy to private/<name>.3mf. 596 credits left.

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
