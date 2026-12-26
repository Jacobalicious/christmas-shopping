# christmas-shopping

Jacob's 2026 Christmas gift planner + custom 3D-printed gifts. A sketch: plain HTML, no build.

## Layout
- index.html: gift planner (ideas, people, budget, NFC tickbox). Data in browser localStorage only.
- game/: Snowball Clash, the family game (see HANDOFF.md). NFC tags hold `jacobalicious.github.io/snowball/#<secret key>` (keys only in private/links.txt, never in the repo).
- card.html: NFC tap-to-open card. Messages live in the CARDS object; each NFC tag holds `card.html#<key>`.
- PICKS.md: gifts chosen per person (MakerWorld links). research/: option lists.
- private/: family photos for chibi figurines. Git-ignored. NEVER commit or push (repo is public).
- HANDOFF.md: current state for the next session.

## Run / test
- Open index.html or card.html straight in a browser. No server, no tests.
- GitHub Pages is on (serves master): https://jacobalicious.github.io/snowball/ (publish the game: `bash tools/push_game.sh` after committing; the old christmas-shopping/game/ link forwards there)

## Chibi figurine workflow
- MakerWorld MakerLab "Aimia" in Jacob's Chrome (logged in): Image mode (upload photo + chibi prompt
  -> 4 images) -> pick one -> "Use for 3D generation" -> Download 3MF. Costs credits (~26 image, ~30 3D).
- Drive it with the screen helper agent. MakerWorld/Printables block the hidden browser.
- Show Jacob the options and let him pick before spending 3D credits.

## Gotchas
- Never buy anything; Jacob pays himself. Hand him Amazon links (amz.py tool).
- Claude can't create repos / enable Pages / install tools here: give Jacob the command.
- Jacob likes cute/chibi style; offer several links to pick from.
- Screenshots for verification: take at scale 0.5.
