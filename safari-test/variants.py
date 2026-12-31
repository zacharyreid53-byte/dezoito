import shutil,os,subprocess
os.makedirs('v');shutil.copytree('dist','v/new')
open('v/list.txt','w').write('new')
