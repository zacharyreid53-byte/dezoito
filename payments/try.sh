#!/bin/bash
# Run in Google Cloud Shell after set-up.sh. Puts a private copy of the game, with everything for sale, at an address
# that only people with the link can find. The real website doesn't change. It disappears after 7 days.
set -euo pipefail
cd "$(dirname "$0")"; rm -rf dist; mkdir dist
cp ../index.html ../account.js ../privacy.html ../*.mp3 dist/
[ ! -f ../bonus/add.py ] || python3 ../bonus/add.py dist/index.html # the Extras section, which must come before the payments
python3 page/add.py dist/index.html page /api
npx --yes firebase-tools@14.27.0 hosting:channel:deploy payments --expires 7d --project dezoito
echo "Open the Channel URL above. Pay with Stripe's test card: 4242 4242 4242 4242, any future date, any three digits."
