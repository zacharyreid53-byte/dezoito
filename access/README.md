# Accessibility

`add.py` puts this in every page with a board while publishing (`tools/collect.sh`), so the games’ own files stay without it.

- **Larger numbers** and **High contrast** are two switches at the end of Settings. They are kept on the device in localStorage `dezoito-access`, apart from the other settings, and every game page follows them (`html.big`, `html.contrast`). High contrast follows the phone’s own Increase Contrast until the player picks it here. `head.js` applies them, `access.css` is the look, and `index.css`, `mines.css`, `mystery.css` and `color.css` hold what only that page needs.
- **Screen readers** (`access.js`): it watches the board and adds to each cell’s label what otherwise only shows as a color or a small number (selected, wrong, notes), says aloud what a tap changed, and leaves a hidden board out until Start. Under High contrast it also underlines wrong numbers.
- **A new game** needs cells with the class `cell` and an `aria-label` with row, column and which half (“upper left”), its states as the classes the other games use (`given` or `lock`, `near`, `sel`, `bad`), and `mark(t,mask)` for its notes. A new state with its own color must be added to the `:not()` lists in access.css.
- **Test:** serve `dist/`, then `node access/access.test.js http://127.0.0.1:8123/`.
