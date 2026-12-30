#!/bin/bash
# Run in Google Cloud Shell. Puts a changed payment server online with the Stripe key it already has, then lists its
# latest requests (time, answer, address; no player data). The website doesn't change.
set -euo pipefail
cd "$(dirname "$0")"; P=dezoito; MODE=current; FB="npx --yes firebase-tools@14.27.0"; export P MODE FB
bash <(sed -n '/^# Permissions that/,$p' set-up.sh) 2>&1 | tail -4
gcloud logging read 'resource.type="cloud_run_revision" AND httpRequest.requestUrl:"/api"' --project $P --freshness 1h --limit 25 --format 'value(timestamp,httpRequest.status,httpRequest.requestUrl)'
