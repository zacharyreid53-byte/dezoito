# Payments and the daily leaderboard

Open since December 29, 2026. tools/collect.sh adds the page part when the site is published; the server is put online by hand.

- functions/: the server, on Cloud Functions. It times the daily puzzle, ranks it, and asks Stripe who has paid. It holds no keys.
- page/: what add.py adds to index.html, plus the terms and the payment part of the privacy page.
- set-up.sh puts the server online. try.sh puts up a private copy of the game to test with. Don't run a plain `firebase deploy` in this folder: it would publish that copy.
- test/: run against the Firebase emulators and fake-stripe.js. Real Stripe has only been used if the test below was done.

- update.sh: puts a changed server online with the key it already has.
- codes.sh: allows one owner's redeem code. The owner's account then makes codes for others in the game. A code works once and opens everything; the database only holds its scrambled form.

- The daily comparison ("That's faster than 72% of players.") is free for everyone with an account; the rank, names and times come with the subscription. me() in functions/index.js sends compare: null without a ranked time, {pct: null} with fewer than 5 ranked times that day (ENOUGH), otherwise {pct}. compare() in page/leaderboard.js puts it in the message after the daily. Tests: test/compare.test.js and test/compare.ui.test.js.

functions/engine.js is a copy of the game's puzzle generator. If the generator changes, copy it here and deploy, or every daily result is refused. The site's address and the $4.99 and $1.99 prices are in functions/.env.dezoito; with a custom domain, put it first in SITES. The prices shown to players are in page/leaderboard.js. The subscription is $2.99 a month (PRICE in functions/index.js, MONTH in page/leaderboard.js and bonus/add.py, index.html, terms.html); who subscribed at $1.99, before December 31, 2026, keeps that price.

## The private test
1. Daily, See where you rank, Start my free trial. The leaderboard and Freeplay open. Puzzle 3 stays locked.
2. Profile icon, Manage subscription, cancel. The profile window shows when it ends.
3. Puzzle 3, Unlock them all for $4.99. All puzzles open. Refund it in Stripe: they lock again after a reload.
4. Arcade: Shaped Play, $1.99 once. It opens only itself. Refund it: it locks again. Minesweeper, Wild Sums and Color Dezoito open with the subscription only; they were sold one by one until December 30, 2026 (GONE in functions/index.js refuses new sales), and who bought one keeps it.
5. Delete the account. The customer is gone in Stripe.

In Stripe, under Developers, Webhooks, every message should show as delivered.

## Opening
1. `bash payments/set-up.sh live`. Test purchases stop counting by themselves.
2. Publish the page with add.py applied (api: /api), and add the /api/** rewrite from payments/firebase.json to the main firebase.json. The rewrite must come after the server is online, or publishing fails.
3. Make one real purchase and refund it.
