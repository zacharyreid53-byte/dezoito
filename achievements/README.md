# Achievements

24 badges in Your stats, with a note when one is earned. `add.py` puts them in the page while publishing (`tools/collect.sh`), so `index.html` in the repo stays without them.

- `achievements.js` holds the list (`GROUPS`), the goals and the drawings. It sits inside the game's own script and works everything out from what the game keeps, so past games count. The gold ring is the one on the Boss Board's badges.
- An earned one is kept in `S.at` as `won-<id>`, which goes to the player's account, and is never taken away. Don't change an id, and don't raise a goal.
- The streak comes from the game (`streak()`, and `DZSTREAK().top` with the streak saver).
- It looks for new ones after a win, when the page opens or comes back (an Arcade game is a page of its own), and after a sync. Never during a game.
- A new Arcade game counts by itself once it is in `ARCADE` (bonus/add.py).
- Test: serve `dist/`, then `node achievements/achievements.test.js http://127.0.0.1:8123/ [folder for pictures]`.
