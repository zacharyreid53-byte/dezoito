# Dezoito

A number puzzle for the browser. Fill the triangles so that:

- every square holds the numbers 1 to 8, each used once
- every diamond adds up to 18, including the half-diamonds that wrap from top to bottom and from left to right

There is a puzzle of the day, the same for everyone, built from the date in the browser. Subscribers can also play past days, from December 1, 2026, in a calendar on the Daily tab. There are also 600 numbered puzzles, 50 for each of four levels on Junior, Classic and XL boards, and the first few of each 50 are free. Each one has a single answer that logic can reach without a guess.

## Run it

The game is in `index.html`, with one music track in `deliberate-thought.mp3`. Player logins, friends and competitions are in `account.js`, which uses Firebase, and `privacy.html` says what they keep. Logins only work on the website's own address. There is no build step and nothing to install. Open the file in a browser to try it.

A push to `main` publishes the site to Firebase Hosting, through `.github/workflows/publish.yml`. The `docs` folder is what the old GitHub Pages address serves: a page that sends players on to the new one with their progress.

## Music credit

"Deliberate Thought" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

The file here is compressed from the original.
