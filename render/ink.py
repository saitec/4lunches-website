# Sumi ink for the site. python ink.py OUT : eight brush strokes and three splashes (alpha only, the page picks the colour), a blot, and an ink painting of every object in ../site/kit.
import sys,os,json,numpy as np
from scipy.ndimage import gaussian_filter as G, map_coordinates as MC, distance_transform_edt as DT
from scipy.spatial import cKDTree
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
OUT=sys.argv[1]; HERE=os.path.dirname(os.path.abspath(__file__)); KIT=HERE+'/../site/kit/'; N=640
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(r,sh,s): n=G(r.normal(size=sh),s,mode='wrap'); return n/n.std()
# each stroke is a cubic path; the page draws the same path to reveal it
P=json.load(open(HERE+'/ink.json'))
def bez(d):
    t=d.replace('M',' ').replace('C',' ').replace(',',' ').split(); q=np.array(t,float).reshape(-1,2); o=[]
    for i in range(0,len(q)-1,3):
        u=np.linspace(0,1,260)[:,None]; a,b,c,e=q[i:i+4]; o.append((1-u)**3*a+3*(1-u)**2*u*b+3*(1-u)*u*u*c+u**3*e)
    return np.concatenate(o)
def stroke(j):
    k,(d,w,dry)=j; r=np.random.default_rng(40+k); C=bez(d); s=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]; L=s[-1]; T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
    Y,X=np.mgrid[:N,:N].astype(float); wx,wy=noise(r,(N,N),60)*4,noise(r,(N,N),60)*4; p=np.stack([X+wx,Y+wy],-1).reshape(-1,2); A=np.zeros(N*N)
    # two passes so that a stroke may cross itself
    H=[slice(0,len(C)//2),slice(len(C)//2,None)]
    B=noise(r,(700,90),(48,.55)); B2=noise(r,(700,90),(110,2.2)); edge=noise(r,(700,2),(26,0))
    for h in H:
        dist,i=cKDTree(C[h]).query(p); i=i+(h.start or 0); q=p-C[i]; u=(q[:,0]*-T[i,1]+q[:,1]*T[i,0]); along=(q*T[i]).sum(1); f=s[i]/L
        ww=w*(.80+.20*np.sin(f*3.0+.4)+.10*B2[(f*699).astype(int),4])*np.where(f>.86,1-.35*sm(.86,1,f),1)
        ww=ww*(1+.045*edge[(f*699).astype(int),(u>0).astype(int)]); v=u/ww
        br=MC(B,[f*640+20,(v*.5+.5)*80+4],order=1,mode='nearest')+.7*MC(B2,[f*640+20,(v*.5+.5)*80+4],order=1,mode='nearest')
        dr=dry*sm(.28,1,f)*2.4+.9*sm(.72,1,np.abs(v)); ink=sm(-1.75+dr-.35,-1.75+dr+.45,br); body=1-sm(.95,1.01,np.abs(v))
        ragged=.10+.16*np.clip(br,-1.5,2); over=np.abs(along)/w; tail=np.where(f<.003,1-sm(ragged,ragged+.06,over+.25*v*v),np.where(f>.997,1-sm(ragged*2.2,ragged*2.2+.07,over),1-sm(.03,.06,over))); cap=tail
        a=body*cap*ink*(.86+.14*np.clip(br,-1,1))*(.90+.10*sm(.6,.96,np.abs(v))); A=np.maximum(A,a)
    return A.reshape(N,N)
def drops(k,r,n,spread,big):
    Y,X=np.mgrid[:N,:N].astype(float); A=np.zeros((N,N)); a0=r.uniform(0,6.28); wob=noise(r,(N,N),7)*1.6
    for _ in range(n):
        a=a0+r.normal(0,spread); R=222+abs(r.normal(0,48)); x,y=320+R*np.cos(a),320+R*np.sin(a); q=big*r.pareto(2.2)*.55+1.8; q=min(q,13); st=1+r.uniform(0,.9)*(q<9)
        if not(24<x<N-24 and 24<y<N-24): continue
        dx,dy=X-x,Y-y; e,g=dx*np.cos(a)+dy*np.sin(a),-dx*np.sin(a)+dy*np.cos(a); A=np.maximum(A,1-sm(q-1.2,q+.6,np.hypot(e/st,g)+wob*(q/14)))
    return A
def blot():
    r=np.random.default_rng(3); Y,X=np.mgrid[:N,:N].astype(float); d=np.hypot(X-320,Y-320); n=noise(r,(N,N),34)*20+noise(r,(N,N),11)*8+noise(r,(N,N),3)*3; return 1-sm(196,240,d+n)
def save(a,n,q=70): o=np.zeros((N,N,4),np.uint8); o[...,3]=np.clip(a*255,0,255); Image.fromarray(o).resize((512,512),Image.LANCZOS).save(f'{OUT}/{n}.webp',quality=q,method=6,alpha_quality=72)
def paint(f):
    a=np.asarray(Image.open(KIT+f+'.webp').convert('RGBA')).astype(float)/255; r=np.random.default_rng(sum(map(ord,f))); al=a[...,3]; L=(a[...,:3]*(.30,.55,.15)).sum(-1)
    wx,wy=noise(r,(N,N),20)*1.9,noise(r,(N,N),20)*1.9; Y,X=np.mgrid[:N,:N]; W=lambda z:MC(z,[Y+wy,X+wx],order=1); al=W(al); L=W(L); solid=al>.55; m=L[solid]; lo,hi=np.percentile(m,(3,96)); L=np.clip((L-lo)/(hi-lo+1e-6),0,1)**.62; L=np.where(al>.05,L,1); 
    bl=G(L*al,2.2)/np.maximum(G(al,2.2),1e-3); D=(G(bl,1.0)-.975*G(bl,2.6))-.012; press=.75+.35*noise(r,(N,N),30); line=1-sm(-.030,-.002,D/np.clip(press,.35,1.5)); line*=al
    n=noise(r,(N,N),14)*.05+noise(r,(N,N),2)*.022; z=G(bl,3.2)+n; wash=.17*(1-sm(.60,.68,z))+.25*(1-sm(.36,.42,z))+.36*(1-sm(.15,.20,z)); wash*=.86+.10*noise(r,(N,N),1.1)*.5+.08*noise(r,(N,N),40)
    ins=DT(solid); wd=np.clip(3.0+1.9*noise(r,(N,N),24),.7,8); rim=(1-sm(wd-1,wd+.8,ins))*solid; ink=np.clip(np.maximum(np.maximum(wash,line*.93),rim*.94),0,.97)[...,None]
    pap=np.array([.955,.905,.80])*(1+.018*noise(r,(N,N),2)[...,None]); rgb=pap*(1-ink)+np.array([.075,.052,.048])*ink; o=np.dstack([np.clip(rgb,0,1),sm(.35,.75,al)]); Image.fromarray((o*255).astype(np.uint8)).resize((448,448),Image.LANCZOS).save(f'{OUT}/{f}.webp',quality=66,method=6,alpha_quality=70)
def go(j):
    k,v=j
    if k=='s': save(stroke(v),f's{v[0]}')
    elif k=='d': r=np.random.default_rng(70+v); save(np.maximum(drops(v,r,46,.55,8),drops(v,r,16,.9,5)),f'd{v}')
    elif k=='b': save(blot(),'blot')
    else: paint(v)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); src=open(HERE+'/../site/pages.js').read()+open(HERE+'/../site/index.html').read(); have={f[:-5] for f in os.listdir(KIT)}
    import re; used=(set(re.findall(r"\['[\w-]+', '(\w+)', '",src))|set(re.findall(r'class="thing"[^>]*kit/(\w+)\.webp',src))|set(re.findall(r'data-pic="(\w+)"',src)))&have
    J=[('s',x) for x in enumerate(P)]+[('d',i) for i in range(3)]+[('b',0)]+[('o',x) for x in sorted(used)]
    with ProcessPoolExecutor(4) as e: list(e.map(go,J))
    print(len(J),'pictures',sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))//1024,'KB')
