# The numbers on the boards

`add.py` sets the colors and the font of the numbers in every game while publishing (`tools/collect.sh`), so the games' own files keep the old ones. Change it there and it changes everywhere. A new game page must hold one of the `OLD` blues, one of the `CLUE` rules (or be listed in `PLAIN`) and rules that `RULE` finds; otherwise publishing stops and says so.

`digits.woff2` holds only 0 to 9, + and =. It is made from B612 Bold (© 2012 The B612 Project Authors, SIL Open Font License 1.1, https://github.com/polarsys/b612): `python3 numbers/font.py b612-latin-700-normal.woff2 numbers/digits.woff2 .95`. Another font goes in the same way.
