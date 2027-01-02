# Adds the leaderboard and the subscription to a built page that already has the logins, as mk.sh makes it.
# Usage: leaderboard.py index.html leaderboard-folder https://address-of-the-server/api
import sys
p,d,api=sys.argv[1:4];s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
r=lambda n:open(d+'/'+n).read()
# The game itself asks window.DZPAID what is paid for. It only lacks a way to repeat the daily's news for a late listener.
sub('const hot=window.claude?.hot;',"window.DZ.daily=()=>tell('show');\nconst hot=window.claude?.hot;")
# Once puzzles 3 to 50 are on sale, 2 of each level are free. A page that already says so is left alone.
if 'const FREE=2,' not in s:sub('const FREE=5,','const FREE=2,')
# The lock windows said that nothing was on sale.
sub('This is a premium feature, and it isn’t on sale yet.','It comes with the monthly subscription, together with the daily leaderboards.')
sub('to 50 will be a one-time purchase, and they aren’t on sale yet.','to 50 are a one-time purchase.')
i=s.index('</style></head>') if '</style></head>' in s else s.index('</style>');s=s[:i]+r('leaderboard.css')+s[i:]
sub('<dialog id="settings"','<dialog id="lb" aria-labelledby="lb-t"><div class="top"><h2 id="lb-t">Leaderboard</h2><button id="lb-x" class="x" aria-label="Close leaderboard">Done</button></div><div id="lb-side" role="group" aria-label="Leaderboard" hidden><button id="lb-daily">Daily</button><button id="lb-league">Weekly league</button></div><div id="lb-in"></div></dialog><dialog id="settings"')
sub('</body></html>','<script>'+r('leaderboard.js').replace('/*LEAGUE*/',r('league.js')).replace('__API__',api)+'</script></body></html>')
sub('<div id="legal"><p>','<div id="legal"><p><a href="terms.html">Terms for purchases</a></p><p>')
open(p,'w').write(s)
# The two pages beside it: the terms, and the privacy page with what paying adds
import os
w=os.path.dirname(os.path.abspath(p));open(w+'/terms.html','w').write(r('terms.html'))
v=open(w+'/privacy.html').read();k='<h2>What stays in your browser</h2>';assert v.count(k)==1
if 'Stripe takes the payment' not in v:open(w+'/privacy.html','w').write(v.replace(k,r('privacy-paid.html')+k))
