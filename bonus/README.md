# Arcade: Freeplay, Minesweeper and Shaped Play

One tab (named in `NAME` in add.py; the code calls it `extras`) with three things, each with its own lock:

- **Freeplay** (called Freestyle before; code names keep the old word) comes with the $1.99 monthly subscription.
- **Minesweeper** is one payment of $1.99. Junior, level 1 is free to try.
- **Shaped Play** is one payment of $1.99 for Rokko, Octagon, Heart, Fish, Cat and Mystery.

`python3 bonus/add.py index.html` adds the pages to a built page that already has Friends, and copies `pages/` next to it. Run it **before** `payments/page/add.py`. It does nothing if the page already has the tab. The built files are committed at the top of the repo, which is what publishes them.

- **Menu:** Arcade takes the place of Freestyle. Its button (`b-free`) moves into its page. Addresses: `#extras`, `#shaped-play`, and `#minesweeper`, which opens Arcade with the Minesweeper window.
- **Locks:** `window.DZPAID({free,mines,shapes})`, true or false for each. The unlock code opens all. The games are pages of their own, so index.html notes the state in localStorage `dezoito-mines-open` and `dezoito-shapes-open`. Like the other locks this is in the browser only, so it stops ordinary players, not someone who edits their browser's storage.
- **Selling:** until an item is on sale its buttons say "Coming soon", with no price. When `payments/` fills and shows `#pro-buy`, `#mines-buy` or `#shapes-buy` (removes `hidden`), that item's buttons turn into the offer and its "isn't on sale yet" line goes. Nothing else to switch. Prices on the buttons: `PRICE` in add.py.
- **Saved games:** stay on the device. They aren't synced and don't count in the stats.
- **Test:** serve the built folder, then `node bonus/ui.test.js http://127.0.0.1:8123/`.
