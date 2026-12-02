import subprocess,numpy as np,os,json
SR=44100
def decode(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32).copy()
def env(x,w=256): return np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'))
def clip(x,t,dur,pre=.004):
  i0=int((t-.04)*SR);seg=np.abs(x[i0:i0+int(.08*SR)]);o=i0+int(np.argmax(seg>seg.max()*.08))
  y=x[o-int(pre*SR):o+int(dur*SR)].copy();n=len(y);a=int(.002*SR);b=min(int(.06*SR),n//2)
  y[:a]*=np.linspace(0,1,a);y[n-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2;return y/np.abs(y).max()
def mix(*p):
  n=max(int(o*SR)+len(s) for s,o,g in p);y=np.zeros(n,np.float32)
  for s,o,g in p: i=int(o*SR);y[i:i+len(s)]+=s*10**(g/20)
  return y/np.abs(y).max()
AF={'deep':"highpass=f=90,equalizer=f=170:t=q:w=1.1:g=-5,equalizer=f=2400:t=q:w=1.2:g=3.5",
    'mid':"highpass=f=120,equalizer=f=220:t=q:w=1:g=-3,equalizer=f=2000:t=q:w=1.2:g=2.5",
    'bright':"highpass=f=180,equalizer=f=6000:t=q:w=1:g=-3",
    'soft':"highpass=f=110,afftdn=nf=-40,equalizer=f=1800:t=q:w=1.2:g=4"}
def enc(y,path,af,peak=-3):
  y=y*10**(peak/20)
  subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af+",alimiter=limit=0.95",'-ac','1','-ar','44100','-c:a','libmp3lame','-b:a','128k',path],input=y.astype(np.float32).tobytes(),check=True)
# option: src, eq, move times, capture (click,place), check, castle (t1,t2)
O={
 '1_deep_thud (current v1.2)':('629181','deep',[9.033,17.137,10.959],(13.881,13.529),11.695,(15.054,16.101)),
 '2_crisp_tock':('733927','mid',[24.417,30.137,40.956],(38.449,24.417),38.449,(30.137,40.956)),
 '3_roomy_tock':('733932','mid',[14.371,25.091,30.52],(19.502,14.371),14.371,(25.091,30.52)),
 '4_soft_felt':('765866','soft',[11.81,20.555,26.289],(10.954,11.81),26.289,(13.206,20.555)),
 '5_bright_click':('629182','bright',[2.565,3.733,28.747],(14.335,30.414),3.733,(17.523,2.565)),
}
os.makedirs('opts',exist_ok=True);demo=[]
for name,(src,eq,mv,cap,chk,cas) in O.items():
  x=decode(f'fs/{src}.mp3');d=f'opts/{name.split()[0]}';os.makedirs(d,exist_ok=True)
  L=.24
  S={f'move{i+1}':clip(x,t,L) for i,t in enumerate(mv)}
  S['capture']=mix((clip(x,cap[0],.05),0,-4),(clip(x,cap[1],L),.03,0))
  S['check']=clip(x,chk,L)                      # same sound family as a move, just the firmest hit
  S['castle']=mix((clip(x,cas[0],.12),0,0),(clip(x,cas[1],L),.12,-1))
  peaks={'move1':-4,'move2':-4,'move3':-4,'capture':-2.5,'check':-2.5,'castle':-3.5}
  for k,y in S.items(): enc(y,f'{d}/{k}.mp3',AF[eq],peaks[k])
  # demo: m m m capture check castle
  seq=[];g=np.zeros(int(.55*SR),np.float32)
  for k in ['move1','move2','move3','capture','move1','check','castle']: seq+= [S[k]*10**(peaks[k]/20),g]
  enc(np.concatenate([np.zeros(int(.2*SR),np.float32)]+seq)/10**(-3/20),f'opts/Option {name}.mp3',AF[eq],-3)
print(os.listdir('opts'))
