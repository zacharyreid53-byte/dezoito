# Game review

After a solved Traditional, Freeplay, daily, past daily or competition puzzle, "Game review" shows a tip to everyone. The whole review and the player's habits open for whoever the payment server calls `plus` (the $4.99 tier, working name Dezoito Plus, not on sale yet) and for redeem codes. No AI: it plays the recorded moves back and checks which logical steps were open. The format is at the top of `review.js`. Arcade games are not covered.

- `add.py` puts it in the page while publishing (`tools/collect.sh`), so index.html stays without it.
- `payments/page/leaderboard.js` opens it with `DZPAID({review:true})`. Its `PLUSSALE` is false, so nobody sees an offer, only the tip. True puts the offer (`window.DZREVIEWBUY`) in the locked view and the tier in terms.html. Only do that after the payment server runs with `PLUS_PRICE`.
- Accounts carry the reviews in `rv`: `account.py merge.js` added that to login/merge.js, which account.js is built from. `privacy.py` added the sentence on the privacy page.
- Tests: `node review.test.js dist/index.html [screenshots]`, `node site.test.js dist [screenshots]`, `node account.test.mjs patched-merge.mjs`.
- `example.js` and `preview.py` make the page Zach tried.
