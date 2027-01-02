#!/bin/bash
# Gathers what the website serves into dist/. Only these kinds of files from the top folder are ever published.
# firebase.json runs this before each deploy.
set -euo pipefail
cd "$(dirname "$0")/.."; rm -rf dist; mkdir dist; shopt -s nullglob
cp -r .well-known dist/   # says which Android app belongs to this site (android/)
cp *.html *.js *.css *.mp3 *.png *.svg *.ico *.woff2 *.webmanifest dist/
# The offers go in last, over whatever version of the game is in index.html, so index.html itself stays without them.
# The Arcade games learn to save to the account the same way.
python3 bonus/hook.py dist
# The game review: remembers the moves of a puzzle and gives a tip after it.
python3 review/add.py dist/index.html
python3 payments/page/add.py dist/index.html payments/page /api
# The daily puzzle reminder, which shows only in an iPhone app that can do it.
python3 remind/add.py dist/index.html
# Achievements, in Your stats.
python3 achievements/add.py dist/index.html
# The colors of the numbers, the same in every game.
python3 numbers/add.py dist
# Rounded corners that share a center with the ones around them.
python3 corners/add.py dist
# A light tap with each entry and a stronger one with a win, on phones that can.
python3 haptics/add.py dist
# Larger numbers, High contrast and what screen readers say.
python3 access/add.py dist
# Icons, Home Screen app and offline copy. Always last: the offline copy lists the finished files.
python3 app/add.py dist
ls dist
