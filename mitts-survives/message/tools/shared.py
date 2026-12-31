# pull shared drawing functions out of the first episode's files into message/engine/shared.js
import re
R='/home/user/desktop-tutorial/mitts-survives/'
src=''.join(open(R+f'other/engine/a{i}.js').read()+'\n' for i in range(1,6))
want=['wallBricks','farCity','lampPost','stormFront','gateFront','ferris','balloon','clown','coastSky','bootprints','hedge','kitchen','kTable','radioBox','lampS','cookie','torchBeam','bookFrame','blizzard','lantern','stormSky','festoon','fairGround','sleepBag']
cons=['BULB','STORMC','LTkit','LTnight','LTmoon','LTstorm','LTgold','LTred','LThid']
out=['// ---------- shared drawing helpers, generated from ../../other/engine/a1..a5.js by tools/shared.py ----------']
def grab(i):
    d=0; j=src.index('{',src.index(')',i)) if src.startswith('function',i) else i
    k=j; q=None
    while True:
        ch=src[k]
        if q:
            if ch=='\\': k+=1
            elif ch==q: q=None
            elif q=='`' and ch=='$' and src[k+1]=='{':
                # skip template expression
                dd=0; k+=1
                while True:
                    if src[k]=='{': dd+=1
                    if src[k]=='}':
                        dd-=1
                        if dd==0: break
                    k+=1
        elif ch=='/' and src[k+1]=='/':
            k=src.index('\n',k)
        elif ch in "'\"`": q=ch
        elif ch=='{': d+=1
        elif ch=='}':
            d-=1
            if d==0: return src[i:k+1]
        k+=1
for c in cons:
    m=re.search(r'(?:const |, )'+c+r' = ',src); i=m.end(); d=0; k=i; q=None
    while True:
        ch=src[k]
        if q:
            if ch==q: q=None
        elif ch in "'\"": q=ch
        elif ch in '{[(': d+=1
        elif ch in '}])': d-=1
        elif d==0 and ch in ',;': break
        k+=1
    out.append(f'const {c} = {src[i:k]};')
for f in want:
    i=re.search(r'function '+f+r'\(',src).start()
    # default object args: find the body brace after the parameter list
    p=src.index('(',i); d=0; k=p
    while True:
        if src[k]=='(': d+=1
        if src[k]==')':
            d-=1
            if d==0: break
        k+=1
    body=grab2=None
    j=src.index('{',k); 
    # brace match from j
    save=src; 
    def match(j):
        d=0;k=j;q=None
        while True:
            ch=src[k]
            if q:
                if ch=='\\': k+=1
                elif ch==q: q=None
                elif q=='`' and ch=='$' and src[k+1]=='{':
                    dd=0;k+=1
                    while True:
                        if src[k]=='{': dd+=1
                        if src[k]=='}':
                            dd-=1
                            if dd==0: break
                        k+=1
            elif ch=='/' and src[k+1]=='/': k=src.index('\n',k)
            elif ch in "'\"`": q=ch
            elif ch=='{': d+=1
            elif ch=='}':
                d-=1
                if d==0: return k
            k+=1
    e=match(j); out.append(src[i:e+1])
open(R+'message/engine/shared.js','w').write('\n'.join(out)+'\n')
