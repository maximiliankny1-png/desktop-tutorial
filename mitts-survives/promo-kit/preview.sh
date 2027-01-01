#!/bin/bash
# promo-kit/preview.sh <dir> <n> out.jpg [cols]  : timing + contact sheet + the quick rule check (S=3,4 only these shots, W=width, FR=.03,.5,.93)
cd "$(dirname "$0")/.."; P=/opt/cbenv/bin/python; $P promo-kit/plan.py $1 $2 && NODE_PATH=$(npm root -g) node promo-kit/render.js sheet $1 $2 $3 ${4:-12} 2>&1 | head -12
$P - $1 $2 <<'X'
import json,sys;L=json.load(open(f'{sys.argv[1]}/shots{sys.argv[2]}.json'));d=[round(s['e']-s['s'],2) for s in L];print(len(L),'shots, avg',round(sum(d)/len(d),2));print('longer than 2 s:',[(i,x) for i,x in enumerate(d) if x>2],' shorter than .35:',[(i,x) for i,x in enumerate(d) if x<.35]);print('same size as the next:',[i for i,(a,b) in enumerate(zip(L,L[1:])) if a['size']==b['size']])
X
