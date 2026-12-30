# Arcade: Freeplay, Climb, Minesweeper, Wild Sums, Color Dezoito and Shaped Play

One tab (named in `NAME` in add.py; the code calls it `extras`) with things that each have their own lock (Climb shares Freeplay’s), and one free game:

- **Freeplay** (called Freestyle before; code names keep the old word) comes with the $1.99 monthly subscription.
- **Climb** comes with the same subscription, no purchase of its own: 12 boards from Junior level 1 to XL level 4, then XL level 4 without end, three lives for the run. Its parts are in `climb/`; `python3 bonus/climb/mk.py payments/functions/engine.js bonus/pages/bonus-climb.html` builds the page. It opens with `free` in DZPAID, is noted as `dezoito-free-open` (one note for every game that comes with the subscription; they are listed in `MEMBERS` in add.py), uses the `#pro-buy` offer, and `#climb` opens its window. Test: `node bonus/climb/ui.test.js <address of the site>`.
- **Minesweeper** is one payment of $1.99. Junior, level 1 is free to try.
- **Wild Sums** (called Mystery at first, and still `mystery` in the code; its name is `WILD` in add.py) is one payment of $1.99. Junior, level 1 is free to try. A Classic level 1 game begun while that was the free one can still be finished.
- **Color Dezoito** is one payment of $1.99. Level 1 is free to try. pages/bonus-color.html is its source: edit it directly.
- **Shaped Play** is one payment of $1.99 for Rokko, Octagon, Heart, Fish, Cat, Star, Butterfly, Dog, Duck and Rocket.
- **Swap** is free for everyone: no lock and nothing for sale. Its parts are in `swap/`; `python3 bonus/swap/mk.py payments/functions/engine.js bonus/pages/bonus-swap.html` builds the page. Tests: `node bonus/swap/verify.js payments/functions/engine.js` checks the puzzles, `node bonus/swap/ui.test.js <address of bonus-swap.html>` plays it.

`python3 bonus/add.py index.html` adds the pages to a built page that already has Friends, and copies `pages/` next to it. Run it **before** `payments/page/add.py`. It does nothing if the page already has the tab. The built files are committed at the top of the repo, which is what publishes them.

- **Menu:** Arcade takes the place of Freestyle. Its button (`b-free`) moves into its page. Addresses: `#extras`, `#shaped-play`, and `#minesweeper`, `#mystery` and `#color`, which open Arcade with that window.
- **Locks:** `window.DZPAID({free,mines,mystery,color,shapes})`, true or false for each. The unlock code opens all. The games are pages of their own, so index.html notes the state in localStorage `dezoito-mines-open`, `dezoito-mystery-open`, `dezoito-color-open` and `dezoito-shapes-open`. Like the other locks this is in the browser only, so it stops ordinary players, not someone who edits their browser's storage.
- **Selling:** until an item is on sale its buttons say "Coming soon", with no price. When `payments/` fills and shows `#pro-buy`, `#mines-buy`, `#mystery-buy`, `#color-buy` or `#shapes-buy` (removes `hidden`), that item's buttons turn into the offer and its "isn't on sale yet" line goes. Nothing else to switch. Prices on the buttons: `PRICE` in add.py.
- **Saved games:** stay on the device. They aren't synced and don't count in the stats.
- **Test:** serve the built folder, then `node bonus/ui.test.js http://127.0.0.1:8123/`.
