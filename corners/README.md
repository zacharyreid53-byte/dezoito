# Concentric corners

Where one rounded box sits inside another, the outer corner is the inner corner plus the gap between them, so both curves share one center. `add.py` puts this in every page while publishing (`tools/collect.sh`), so the games’ own files keep their old corners. Change it here and it changes everywhere.

- `main.css` is for index.html, `glass.css` for the games with a glass panel around their keys, `flat.css` for the others, and `message.css` is added for the games with buttons inside their message (`MSG` in add.py). Every sum starts from `--r`, a button’s corner (14px). If a padding changes in a game, change its sum here too.
- The account button grows into its window in script (`big` in ui.js); add.py sets the corner it grows to.
- `node corners/check.js dist 393x659 main` opens the screens (`main`, or `arcade` for the games) at that size and lists each box whose corner doesn’t follow the one around it. Known and fine: a button centered in the fixed-height message, “Play free” in an Arcade row that wraps on the smallest phones, and the level buttons of the old hexagon and octagon pages, which have no corner.
