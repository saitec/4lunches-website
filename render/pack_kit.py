# pack finished renders for the site. Run the Blender scripts in t1/ and t2/ (two at once), then this.
import os,glob; from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
D='../site/kit/'; J=[]
for p in glob.glob('t[12]/*.png'):
    n=os.path.basename(p)[:-4]
    if n[0] in 'km' and n[1:2] in '_012345': continue
    J.append((p,n))
def go(j):
    p,n=j
    try: a=Image.open(p); a.load()
    except Exception: return
    if n=='pin': a=a.crop(a.getchannel('A').getbbox()); a.thumbnail((640,640),Image.LANCZOS); a.save(D+n+'.webp',quality=88,method=6); return
    if n[0]=='c' and n[1:2].isdigit(): a.resize((1200,600),Image.LANCZOS).save(D+n+'.webp',quality=80,method=5,alpha_quality=80); return
    a.resize((640,640),Image.LANCZOS).save(D+n+'.webp',quality=82,method=6,alpha_quality=88)
with X(4) as x: list(x.map(go,J))
for n in 'gold gold2 nigiri gunkan tamago roots tiles'.split():
    if os.path.exists(D+n+'.webp'): os.remove(D+n+'.webp')
F=os.listdir(D); print(len(F),'files',sum(os.path.getsize(D+f) for f in F)//1024,'KB'); 
import re; want={m for m in re.findall(r"kit/([\w]+)\.webp",open('../site/index.html').read()+open('../site/style.css').read())}|set(re.findall(r"\['[\w-]+', '(\w+)', '",open('../site/pages.js').read())); print('missing',sorted(want-{f[:-5] for f in F}),'unused',sorted({f[:-5] for f in F}-want))
