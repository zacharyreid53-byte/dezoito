# The Android app

A small app that shows https://dezoito.web.app full screen in the phone's own Chrome (a Trusted Web Activity). The game itself is not in here, so publishing the website updates the app too, and it needs no new upload to Google Play.

- What the app opens, and its name and colors: `app/src/main/AndroidManifest.xml`, `res/values/`. Icons: `node app/icons.js` in the top folder.
- It opens the site with `?app=android`. `payments/page/leaderboard.js` then leaves out prices and Stripe buttons (`APP`), because Google Play doesn't allow them. Purchases made on the website open here after signing in. Test: `app/test/android.test.js`.
- `.well-known/assetlinks.json` in the top folder tells phones that this app belongs to the site. It needs the fingerprint of every key the app is signed with: the upload key, and Google's own key from Play Console, App signing, once the app is there. Without it the app shows an address bar.
- `.github/workflows/android.yml` builds it and opens it on a simulated phone (`try.sh`, `try.js`). It holds no key, so its bundle is unsigned.
- A new upload needs a higher `versionCode` in `app/build.gradle`, and must target the Android version that Google Play asks for that year.

## Buying in the app (Zach chose Stripe, for US players, on December 30, 2026)

Off until `APPSALES` in `payments/page/leaderboard.js` is true. Order of the day:

1. Zach joins alternative billing for US users in Play Console (Monetization settings) and opts the app in.
2. Zach switches on the Google Play Android Developer API in the Google Cloud project, and gives the payment server's own Google account "Manage orders and subscriptions" for this app in Play Console.
3. The payment server is updated (`payments/update.sh`, ask Zach first). `payments/functions/play.js` then reports app sales, renewals and refunds. The next checkout also adds `invoice.paid` to what Stripe sends.
4. Test with a license tester's account, which Google doesn't bill. Then set `APPSALES`, and update the terms and privacy pages.

The path of a sale: page, `intent://buy`, `BuyActivity` (Google's check, notice and token), page again with `?play=`, Stripe, webhook, Google. Tests: `app/test/appsales.test.js`, `payments/test/play.test.js`, `payments/test/api.test.js`.
