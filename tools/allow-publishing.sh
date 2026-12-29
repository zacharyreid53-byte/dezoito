#!/bin/bash
# Run once, in Google Cloud Shell, signed in to the Google account that owns the Dezoito project.
# Lets this repository's main branch publish the website to Firebase Hosting, and nothing else. Safe to run again.
set -euo pipefail
P=dezoito; N=1001595038371; OWNER_ID=299317792; REPO=zacharyreid53-byte/dezoito
SA=site-publisher@$P.iam.gserviceaccount.com; POOL=projects/$N/locations/global/workloadIdentityPools/github
[ "$(gcloud projects describe $P --format='value(projectNumber)')" = "$N" ] || { echo "This Google account can't open the Dezoito project. Switch accounts, then run this again."; exit 1; }
echo "1 of 4: turning on the Google services this needs"
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com firebase.googleapis.com firebasehosting.googleapis.com --project=$P
echo "2 of 4: creating the publisher"
gcloud iam service-accounts describe $SA --project=$P >/dev/null 2>&1 || { gcloud iam service-accounts create site-publisher --display-name="Publishes the website from GitHub" --project=$P; sleep 15; }
for r in firebasehosting.admin firebase.viewer serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding $P --member="serviceAccount:$SA" --role="roles/$r" --condition=None --quiet >/dev/null; done
echo "3 of 4: trusting the main branch of $REPO"
gcloud iam workload-identity-pools describe github --location=global --project=$P >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location=global --display-name=GitHub --project=$P
gcloud iam workload-identity-pools providers describe dezoito --workload-identity-pool=github --location=global --project=$P >/dev/null 2>&1 || \
gcloud iam workload-identity-pools providers create-oidc dezoito --workload-identity-pool=github --location=global --project=$P \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition="assertion.repository=='$REPO' && assertion.repository_owner_id=='$OWNER_ID' && assertion.ref=='refs/heads/main'"
gcloud iam service-accounts add-iam-policy-binding $SA --project=$P --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/$POOL/attribute.repository/$REPO" --quiet >/dev/null
echo "4 of 4: checking"
gcloud iam workload-identity-pools providers describe dezoito --workload-identity-pool=github --location=global --project=$P --format='value(state)'
echo "Done. Tell Claude: publishing is allowed."
