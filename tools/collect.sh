#!/bin/bash
# Gathers what the website serves into dist/. Only these kinds of files from the top folder are ever published.
# firebase.json runs this before each deploy.
set -euo pipefail
cd "$(dirname "$0")/.."; rm -rf dist; mkdir dist; shopt -s nullglob
cp *.html *.js *.css *.mp3 *.png *.svg *.ico *.woff2 *.webmanifest dist/
ls dist
