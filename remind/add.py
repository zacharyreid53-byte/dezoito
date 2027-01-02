# Puts the daily puzzle reminder into the finished page's Settings. Run by tools/collect.sh. Usage: add.py dist/index.html
import sys,os,re
p=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__));s=open(p,encoding='utf-8').read()
assert 'set-remind' not in s,'already done'
ROWS='''<label for="set-remind" hidden><span>Daily puzzle reminder</span><input id="set-remind" type="checkbox" role="switch"></label>
<label for="set-remind-at" hidden><span>Remind me at</span><input id="set-remind-at" type="time" required></label>
<div id="remind-off" role="status" hidden><p>Notifications are off for Dezoito on this iPhone. Allow them in the iPhone’s Settings to get the reminder.</p><button id="remind-go">Open Settings</button></div>
'''
m=re.search(r'<dialog id="settings".*?</dialog>',s,re.S);assert m
# After Show Hint and Check, above the Accessibility heading
k='<input id="set-hints" type="checkbox" role="switch"></label>\n';assert m[0].count(k)==1;i=m.start()+m[0].index(k)+len(k);s=s[:i]+ROWS+s[i:]
assert s.count('</body></html>')==1
CSS='<style>#settings label[hidden]{display:none}#set-remind-at{font:inherit;font-weight:700;min-height:44px;min-width:112px;padding:0 12px;border:0;border-radius:14px;background:var(--deep);box-shadow:inset 0 0 0 1px #ffffff40;color:inherit;color-scheme:dark}#remind-off p{margin:8px 0;font-size:15px}</style>'
s=s.replace('</body></html>',CSS+'<script>'+open(here+'/remind.js',encoding='utf-8').read()+'</script></body></html>')
open(p,'w',encoding='utf-8').write(s)
