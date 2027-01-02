#!/bin/bash
# Run in Google Cloud Shell. Tries the change between the two subscriptions on Stripe's own page, with Stripe's test key.
# It only talks to Stripe's test side: no server, website or real card is touched, and the key isn't saved.
set -euo pipefail
cd "$(dirname "$0")/functions"; npm ci --no-audit --no-fund --silent
read -rsp "Paste Stripe's test secret key (sk_test_ or rk_test_) once, then press Enter (it stays invisible): " K; echo
K=$(printf %s "$K" | tr -d '[:space:]')
case "$K" in sk_test_*|rk_test_*) ;; *) echo "That isn't a test key, so nothing was done. It must start with sk_test_ or rk_test_."; exit 1;; esac
STRIPE_TRY="$K" node ../test/try-plus.js
