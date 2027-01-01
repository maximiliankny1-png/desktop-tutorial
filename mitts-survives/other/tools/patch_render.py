"""patch.py ep cmd : rebuild seg/full.mp4 from the old full render plus only the scenes that changed.  cmd = plan | render | join"""
import json, sys, os, subprocess, re
S='/tmp/claude-0/s/701973298250/scratchpad'; ep, cmd = sys.argv[1:3]; R='/home/user/desktop-tutorial/mitts-survives/'+ep; os.chdir(R)
NEW=json.load(open('timeline.json')); OLD=json.load(open(f'{S}/old_{ep}.json')); FPS=60
ins={'other':'aghost','message':'bice'}[ep]; extra={'other':[],'message':['bcable','bstudio']}[ep]
def sc(T,i): return next(s for s in T['scenes'] if s['id']==i)
n=sc(NEW,ins); ids=[s['id'] for s in NEW['scenes']]; nxt=ids[ids.index(ins)+1]
shift=round((sc(NEW,nxt)['start']-sc(OLD,nxt)['start'])*FPS)
cuts=json.loads(subprocess.run(['node',f'{S}/shots.js',R],capture_output=True,text=True).stdout)   # shot starts in frames (new timeline)
F=lambda t:round(t*FPS)
def cut_after(f): return min(c for c in cuts if c>=f+30)      # a hard cut well after the scene's own transition
ranges=[]
for i in extra+[ins]:
    s=sc(NEW,i); j=ids.index(i); a=F(s['start']); b=F(NEW['scenes'][j+1]['start']); ranges.append([max(0,a-2), cut_after(b)])
ranges.sort(); m=[]
for r in ranges:
    if m and r[0]<=m[-1][1]: m[-1][1]=max(m[-1][1],r[1])
    else: m.append(r)
tot=F(NEW['total']); segs=[]; cur=0; x=F(n['start'])
for a,b in m:
    if a>cur: segs.append(('old',cur,a))
    segs.append(('new',a,b)); cur=b
if cur<tot: segs.append(('old',cur,tot))
if cmd=='plan': print('shift',shift,'total',tot,'old total',F(OLD['total']),segs,'new frames',sum(b-a for k,a,b in segs if k=='new')); sys.exit()
jobs=[]
for k,a,b in segs:
    if k=='new':
        f=a
        while f<b: jobs.append((f,min(b,f+1000))); f+=1000
name=lambda a,b:f'seg/p_{a}_{b}.mp4'
if cmd=='jobs': [print(a,b) for a,b in jobs if not os.path.exists(name(a,b))]; sys.exit()
if cmd=='join':
    inp=['-i',f'{S}/oldfull_{ep}.mp4']; fc=[]; lab=[]; k_=1
    nold=sum(k=='old' for k,_,_ in segs); fc.append(f"[0:v]split={nold}"+''.join(f'[o{i}]' for i in range(nold))); oi=0
    for k,a,b in segs:
        if k=='old':
            d=shift if a>x else 0; fc.append(f'[o{oi}]trim=start_frame={a-d}:end_frame={b-d},setpts=PTS-STARTPTS[v{len(lab)}]'); oi+=1; lab.append(f'[v{len(lab)}]')
        else:
            f=a
            while f<b: g=min(b,f+1000); inp+=['-i',name(f,g)]; fc.append(f'[{k_}:v]setpts=PTS-STARTPTS[v{len(lab)}]'); k_+=1; lab.append(f'[v{len(lab)}]'); f=g
    fc.append(''.join(lab)+f'concat=n={len(lab)}:v=1:a=0,fps=60[v]')
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fc),'-map','[v]','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','seg/full.mp4'],check=True)
    c=subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0','seg/full.mp4'],capture_output=True,text=True).stdout.strip(); print('frames',c,'expected',tot)
