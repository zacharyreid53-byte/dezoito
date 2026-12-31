# Game review (draft, not on the site)

After a solved Traditional, Freeplay, daily or competition puzzle, "Game review" shows a tip to everyone, and the whole review and the player's habits to subscribers of the $4.99 tier (working name Dezoito Plus). No AI: it plays the recorded moves back and checks which logical steps were open. The format is at the top of `review.js`. Arcade games are not covered.

- `add.py page.html` puts it in a built page, after `lesson/add.py` and before `payments/page/add.py`. It is not part of any build yet.
- `account.py merge.js` lets accounts carry the reviews (then rebuild account.js); `privacy.py privacy.html` adds the sentence that must go live with it.
- The shop opens it with `DZPAID({review:true})`. `window.DZREVIEWBUY(element)` fills the offer in the locked view.
- Tests: `node review.test.js page.html [screenshots]`, `node account.test.mjs patched-merge.mjs`.
- `example.js` and `preview.py` make the page Zach tried.
