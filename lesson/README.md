# The one-minute lesson

`lesson.html` teaches the two rules on a 28-cell practice board: four guided numbers, then four on the player's own. `python3 lesson/add.py index.html engine.js` builds it beside the page and adds the ways in (under Start for new players, and at the top of How to play). It runs after `bonus/add.py`. It needs `mali.woff2` and `nunito.woff2`, which come with the Arcade.

- `ui.js` holds the board, the words and the steps; `page.html` the look; `confetti.js` is the game's own.
- `node lesson/verify.js payments/functions/engine.js lesson/ui.js` proves the board has one answer and each step can be worked out.
- `node lesson/lesson.test.js <address of the site>` plays it at nine window sizes; `node lesson/site.test.js <address>` checks the ways in.
- Finishing it sets localStorage `dezoito-lesson`. It keeps no stats.
