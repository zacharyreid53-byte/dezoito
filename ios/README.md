# The iPhone app

A small app that shows https://dezoito.web.app full screen. The game itself isn't in here, so publishing the website updates the app too. A new upload is only needed when something in this folder changes.

- `Dezoito/GameViewController.swift`: the page, the offline message, links that leave the game. The site's own offline copy (`app/sw.js`) works in here because the address is listed under `WKAppBoundDomains` in `Info.plist`.
- `Dezoito/Bridge.swift`: what the page may ask the app for. The page knows it is in the app by `window.DZAPP`.
- `Dezoito/Shop.swift`: purchases through Apple (StoreKit 2). Zach chose Apple's payments for this app on December 30, 2026; Stripe stays on the website and in Android. The page's part is in `payments/page/leaderboard.js` (`IOS`), the server's in `payments/functions/apple.js`.
- `Dezoito/GoogleLogin.swift`: Google sign-in, which Google doesn't allow inside a web view. It needs `GOOGLE_CLIENT` in the project's build settings: the `CLIENT_ID` from the iOS app's `GoogleService-Info.plist` in Firebase. It isn't a secret.
- `Dezoito/Reminder.swift`: the daily puzzle reminder. The phone itself keeps it, planned 14 days ahead, so no server is involved. The page's part is in `remind/`.
- Icons: `node app/icons.js` in the top folder.

## Rules from Apple that shaped it (checked December 30, 2026)

- Things that unlock parts of the game are sold through Apple, and redeem codes may not unlock anything (3.1.1), so codes are hidden here. A Restore purchases button is required.
- What was bought on the website may open here because the same things are for sale here (3.1.3(b)).
- Next to Google there must be a login that collects at most a name and email and lets people keep the email private (4.8). The username login asks for no email.
- An app has to be more than a repackaged website (4.2). That is judged for the App Store and for testers outside the team, not for internal TestFlight testers.

## Products

`app.web.dezoito.` plus `monthly` (subscription, $2.99, first 7 days free: an introductory offer, free, 1 week; described as "Leaderboards, past dailies and every Arcade game", which names no games because Apple allows few characters there), `trad` ($4.99, bought once) and `shapes` (Shaped Play, $1.99, bought once). The other paid Arcade games come only with the subscription. They must exist in App Store Connect under these exact names. TestFlight purchases are pretend and never charge anyone, but they do open things in the account that makes them; the server marks them `test` but treats them like real ones, because Apple's reviewers need them to work. Before the App Store launch, remove the `apple` field from `subs/{uid}` and the matching `applebuys` for the testers' accounts, or they keep what they got for nothing. Someone who already had the website's free trial can still get Apple's, because Apple decides who is offered it.

## Tests

`.github/workflows/ios.yml` plays the app on a simulated iPhone, including a purchase and offline play. Then it takes the App Store pictures on the largest one (`StorePictures.swift`). The pictures go into a draft release. The chosen ones are in `store/`, renamed in the order of the App Store page; the workflow `testflight.yml`, step `pictures`, uploads them. The Arcade's picture is left out on purpose: it shows a price, which Apple doesn't want there (2.3.7). Without a Mac: `node app/test/ios.test.js` (page), `node payments/test/apple.test.js` (proofs), `payments/test/apple.api.test.js` (server, in the emulators).
