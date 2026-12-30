#!/bin/bash
# Run in Google Cloud Shell. Lets one redeem code be used by an owner, who can then make codes for others in the game.
# It takes the code's scrambled form (SHA-256 of the code in capitals without dashes), so the code itself is never typed here.
#   bash payments/codes.sh 64-letters-and-digits
set -euo pipefail
[[ "${1:-}" =~ ^[0-9a-f]{64}$ ]] || { echo "Give the 64-character form of the code."; exit 1; }
C=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH -H "authorization: Bearer $(gcloud auth print-access-token)" -H 'content-type: application/json' \
  -d '{"fields":{"owner":{"booleanValue":true}}}' "https://firestore.googleapis.com/v1/projects/dezoito/databases/(default)/documents/codes/$1?currentDocument.exists=false")
[ "$C" = 200 ] && echo "Ready: the owner's code can be used once." || { echo "That didn't work (answer $C)."; exit 1; }
