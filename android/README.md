# The Android app

A small app that shows https://dezoito.web.app full screen in the phone's own Chrome (a Trusted Web Activity). The game itself is not in here, so publishing the website updates the app too, and it needs no new upload to Google Play.

- What the app opens, and its name and colors: `app/src/main/AndroidManifest.xml`, `res/values/`. Icons: `node app/icons.js` in the top folder.
- It opens the site with `?app=android`. `payments/page/leaderboard.js` then leaves out prices and Stripe buttons (`APP`), because Google Play doesn't allow them. Purchases made on the website open here after signing in. Test: `app/test/android.test.js`.
- `.well-known/assetlinks.json` in the top folder tells phones that this app belongs to the site. It needs the fingerprint of every key the app is signed with: the upload key, and Google's own key from Play Console, App signing, once the app is there. Without it the app shows an address bar.
- `.github/workflows/android.yml` builds it and opens it on a simulated phone (`try.sh`, `try.js`). It holds no key, so its bundle is unsigned.
- A new upload needs a higher `versionCode` in `app/build.gradle`, and must target the Android version that Google Play asks for that year.
