# Daily puzzle reminder

A switch and a time in Settings. Off until the player turns it on; 9:00 AM unless they pick another time. It shows only in an iPhone app that says `remind:true` in `window.DZAPP` (the builds after 1.0 build 5). The website, the Home Screen app and the Android app don't have it: there it would need a server that sends the notifications.

- `add.py` puts `remind.js` and the Settings rows into the finished page while publishing (`tools/collect.sh`), so `index.html` stays without them.
- `ios/Dezoito/Reminder.swift` plans the next 14 days on the phone. Opening the game plans them again, and a day whose daily is already solved is left out. After 14 days without opening the game the reminders stop.
- The choice is kept on the device (`dezoito-remind`), not in the account.
- A tap opens the daily. Nothing shows while the game is open.

Tests: `bash tools/collect.sh && node remind/remind.test.js`; on a simulated iPhone `test6Reminder` in `ios/DezoitoUITests/PlayTests.swift`.
