# Dezoito as an app

What makes the website installable (Home Screen on iPhone and Android) and playable without internet. `add.py` puts it into `dist/` while publishing, as the last step of `tools/collect.sh`, so `index.html` and the games' pages on `main` stay without it.

- `sw.js`: the offline copy. Pages always come from the internet when there is one; the copy is used only without a connection, or if a page takes more than 6 seconds. `add.py` fills in the list of files and a version made from their contents, so each publish replaces the copy. Never point it at `/api/` or `/__/` (sign-in).
- `app.js`: registers it, and brings an app that was left open up to date when the player comes back, but never during a game or with a window open.
- `manifest.webmanifest`, `icons/`: name and icons. `node app/icons.js` redraws them (Playwright).
- `test/offline.test.js`: `bash tools/collect.sh && node app/test/offline.test.js`.

The music file is left out of the offline copy because it is 2 MB. To switch offline play off again, replace `sw.js` with one that only unregisters itself: deleting it would leave old copies in place.
