# The numbers on the boards

`add.py` sets the colors of the numbers in every game while publishing (`tools/collect.sh`), so the games' own files keep the old ones. Change a color there and it changes everywhere. A new game page must hold one of the `OLD` blues and one of the `CLUE` rules, or be listed in `PLAIN`; otherwise publishing stops and says so.
