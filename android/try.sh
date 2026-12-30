#!/bin/bash
# Opens the app on the simulated phone and takes pictures. Chrome is told to trust the app, because only the
# Google Play version is signed with a key that the website vouches for.
set -x; mkdir -p shots; shot(){ adb exec-out screencap -p > "shots/$1.png"; }
echo '_ --disable-fre --no-first-run --no-default-browser-check --disable-digital-asset-link-verification-for-url="https://dezoito.web.app"' > /tmp/c
adb push /tmp/c /data/local/tmp/chrome-command-line; adb shell chmod 644 /data/local/tmp/chrome-command-line; adb shell am set-debug-app --persistent com.android.chrome
adb shell dumpsys package com.android.chrome | grep versionName | head -1 | tee shots/chrome.txt
adb install android/app/build/outputs/apk/debug/app-debug.apk || exit 1
adb logcat -c; adb shell am start -W -n app.web.dezoito/.LauncherActivity; sleep 25; shot 1-home; adb logcat -d -b crash | head -60; adb logcat -d | grep -iE 'app.web.dezoito|chrom|cr_' | grep -vE 'dex2oat|artd' | head -90
adb shell dumpsys activity activities | grep -iE 'ResumedActivity' | tee shots/activity.txt
# Drives the page through Chrome's own debugging port, so taps don't depend on the phone's size
adb forward tcp:9222 localabstract:chrome_devtools_remote; sleep 2; curl -s http://127.0.0.1:9222/json > shots/pages.json
npm i --prefix /tmp/ws ws >/dev/null 2>&1; NODE_PATH=/tmp/ws/node_modules node android/try.js | tee shots/result.txt; code=${PIPESTATUS[0]}
adb logcat -d | grep -iE 'dezoito|TWA|AndroidRuntime' | tail -80 | tee shots/log.txt
pid=$(adb shell pidof app.web.dezoito); adb shell cmd package query-activities -a android.intent.action.MAIN -c android.intent.category.LAUNCHER | grep -c app.web.dezoito
exit $code
