# Extras: Freestyle and the bonus games

Seven games in a section of their own, sold as one $2.99 one-time bundle: Rokko, Octagon, Heart, Fish, Cat, Mystery and Mines.

`python3 bonus/add.py index.html` adds the page to a built page that already has Friends, and copies `pages/` next to it. Run it **before** `payments/page/add.py`. Nothing here is on the real site until the built files are committed at the top of the repo; keep it that way until buying works there.

- **One tab:** the Extras button takes the place of Freestyle in the menu. Freestyle's button (`b-free`) moves into the Extras page and keeps its own lock: it belongs to the subscription, the seven games to the bundle.
- **Lock:** `window.DZPAID({bonus:true})` opens the games and `{bonus:false}` locks them again. The unlock code opens them too. The games are pages of their own, so index.html notes the state in localStorage `dezoito-bonus`, and a locked page goes back to `./#bonus`. Like the other locks this is in the browser only, so it stops ordinary players, not someone who edits their browser's storage.
- **Buying:** `payments/` fills and shows `#bonus-buy` in the dialog `#bonus`. The "aren't on sale yet" line hides itself then.
- **Section:** id `extras`, address `#bonus`, menu button `b-extras`.
- **Saved games:** stay on the device. They aren't synced and don't count in the stats.
- **Test:** serve the built folder, then `node bonus/ui.test.js http://127.0.0.1:8123/`.
