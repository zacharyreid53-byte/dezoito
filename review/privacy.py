# Says on the privacy page what reviews keep. Usage: privacy.py privacy.html
import sys
p=sys.argv[1];s=open(p).read()
a='with a record of their own of up to 2,000.'
b=a+' For Traditional, Freeplay, daily and competition puzzles, we also keep a review of up to 500 solved puzzles: which kinds of steps you took and how long they took, where you slowed down, and how many numbers you got wrong. We use it to show you tips. No other player can see it.'
assert s.count(a)==1
if b not in s:s=s.replace(a,b)
open(p,'w').write(s)
