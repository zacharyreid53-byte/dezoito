#!/bin/bash
# Run in Google Cloud Shell, signed in to the Google account that owns the Dezoito project, on the pay-as-you-go plan.
# Puts the payment server online with a Stripe key. The website doesn't change. Safe to run again.
#   bash payments/set-up.sh         with Stripe's test key
#   bash payments/set-up.sh live    with the live key, once testing is done: from then on, cards are really charged
set -euo pipefail
cd "$(dirname "$0")"; P=dezoito; N=1001595038371; MODE=${1:-test}; FB="npx --yes firebase-tools@14.27.0"
[ "$MODE" = test ] || [ "$MODE" = live ] || { echo "Use: bash payments/set-up.sh, or bash payments/set-up.sh live"; exit 1; }
[ "$(gcloud projects describe $P --format='value(projectNumber)')" = "$N" ] || { echo "This Google account can't open the Dezoito project. Switch accounts, then run this again."; exit 1; }
[ "$(gcloud billing projects describe $P --format='value(billingEnabled)')" = True ] || { echo "The project isn't on the pay-as-you-go plan yet. Upgrade it in Firebase, then run this again."; exit 1; }
$FB projects:list 2>/dev/null | grep -q "$N" || $FB login --no-localhost
echo "1 of 4: your Stripe $MODE key"
while :; do
  read -rsp "Paste the secret key that starts with sk_${MODE}_ or rk_${MODE}_ once, then press Enter (it stays invisible): " K; echo
  K=$(printf %s "$K" | tr -d '[:space:]')
  # Says what was pasted instead, by its kind and length only, never the text itself.
  case "$K" in
    *[sr]k_${MODE}_*) K="${K#"${K%%[sr]k_${MODE}_*}"}"; K="${K%%[^A-Za-z0-9_]*}";;
    '') echo "Nothing arrived. Click in this window, paste with Cmd+V, then press Enter."; continue;;
    *pk_live_*|*pk_test_*) echo "That is the publishable key (pk_). The secret key is needed: it starts with sk_${MODE}_ or rk_${MODE}_."; continue;;
    *[sr]k_test_*|*[sr]k_live_*) echo "That is a secret key, but from Stripe's other mode. It must start with sk_${MODE}_ or rk_${MODE}_."; continue;;
    *whsec_*|*mk_*) echo "That is another kind of Stripe code, not the secret key."; continue;;
    *) echo "That isn't a Stripe key: ${#K} characters arrived, without sk_${MODE}_ or rk_${MODE}_ in them. Copy the key in Stripe again."; continue;;
  esac
  # Nothing shows while pasting, so it is easy to paste twice. Stripe itself says whether the key is good.
  [ "$(printf %s "$K" | grep -o "[sr]k_${MODE}_" | wc -l)" = 1 ] || { echo "The key was pasted more than once. Paste it just once."; continue; }
  C=$(printf 'user = "%s:"' "$K" | curl -s -o /dev/null -w '%{http_code}' -K - https://api.stripe.com/v1/balance || true)
  [ "$C" = 200 ] && { echo "Stripe accepts this key."
    A=$(printf 'user = "%s:"' "$K" | curl -s -K - https://api.stripe.com/v1/account | grep -oE '"charges_enabled": *(true|false)' | grep -oE 'true|false' || true)
    echo "Stripe allows this account to take payments: ${A:-unknown}"; break; }
  echo "Stripe didn't accept that key (answer $C). Copy it again and paste it once."
done
printf %s "$K" | $FB functions:secrets:set STRIPE_KEY --data-file - --force --project $P; unset K
echo "2 of 4: letting the website's publisher see the server"
for r in cloudfunctions.viewer run.viewer; do gcloud projects add-iam-policy-binding $P --member="serviceAccount:site-publisher@$P.iam.gserviceaccount.com" --role="roles/$r" --condition=None --quiet >/dev/null || echo "Skipped $r: run tools/allow-publishing.sh first, then this again."; done
echo "3 of 4: putting the server online (a few minutes)"
npm ci --prefix functions --no-audit --no-fund
# Permissions that Google has just switched on can take a few minutes to work, so a first failure gets two more tries.
for i in 1 2 3; do $FB deploy --only functions,firestore:indexes --project $P --force && break
  [ $i = 3 ] && { echo "The server couldn't be put online. Send Claude the lines above."; exit 1; }; echo "Google may still be switching things on. Trying again in 90 seconds."; sleep 90; done
echo "4 of 4: checking"
for i in 1 2 3 4 5 6; do R=$(curl -s -X POST https://us-central1-$P.cloudfunctions.net/api/me || true); [ "$R" = '{"error":"login"}' ] && break; sleep 10; done
[ "$R" = '{"error":"login"}' ] && echo "Done. Tell Claude: the payment server is online with the $MODE key." || { echo "The server didn't answer as expected. Send Claude this: $R"; exit 1; }
