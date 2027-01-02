# Haptics

A light tap when an entry changes the board, and a stronger one when the puzzle is solved, in every game. `add.py` puts it in the pages while publishing (`tools/collect.sh`), so the games' own files stay without it.

- The tap must never tell whether a number is right. It is the same for every entry and comes from the board having changed, not from any check. A full board with mistakes gets only the light tap.
- iPhone app: needs the build whose `window.DZAPP` has `haptics` (`ios/Dezoito/Bridge.swift`, case `haptic`). Older builds stay silent and show no switch.
- Android, in the app and in Chrome: `navigator.vibrate`.
- iPhone Safari and the Home Screen app: nothing. Apple offers web pages no vibration, and iOS 26.5 closed the workaround with a hidden switch (checked January 2, 2027).
- The switch is Settings, Vibration, on by default. It is kept on the device (`dezoito-vibration`) and hidden where the phone can't do it.
- A new game with `function confetti(){` and keys in `#pad` joins by itself. Any other needs a line in `MORE` in add.py.

Test: `bash tools/collect.sh && node haptics/test.js`
