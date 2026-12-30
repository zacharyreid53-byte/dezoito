# Extras: Freeplay, Minesweeper and Shaped Play

One tab with three things, each with its own lock:

- **Freeplay** (called Freestyle before; code names keep the old word) comes with the $1.99 monthly subscription.
- **Minesweeper** is one payment of $1.99. Junior, level 1 is free to try.
- **Shaped Play** is one payment of $1.99 for Rokko, Octagon, Heart, Fish, Cat and Mystery.

`python3 bonus/add.py index.html` adds the pages to a built page that already has Friends, and copies `pages/` next to it. Run it **before** `payments/page/add.py`. Nothing here is on the real site until the built files are committed at the top of the repo; keep it that way until buying works there.

- **Menu:** Extras takes the place of Freestyle. Its button (`b-free`) moves into the Extras page. Addresses: `#extras`, `#shaped-play`, and `#minesweeper`, which opens Extras with the Minesweeper window.
- **Locks:** `window.DZPAID({free,mines,shapes})`, true or false for each. The unlock code opens all. The games are pages of their own, so index.html notes the state in localStorage `dezoito-mines-open` and `dezoito-shapes-open`. Like the other locks this is in the browser only, so it stops ordinary players, not someone who edits their browser's storage.
- **Buying:** `payments/` fills and shows `#mines-buy` and `#shapes-buy` in the windows `#mines` and `#shapes`. The "isn't on sale yet" line hides itself then. The prices on the buttons are `PRICE` in add.py.
- **Saved games:** stay on the device. They aren't synced and don't count in the stats.
- **Test:** serve the built folder, then `node bonus/ui.test.js http://127.0.0.1:8123/`.
