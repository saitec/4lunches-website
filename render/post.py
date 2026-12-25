# The lens and the lab, after the renderer: haze by depth, bloom, halation, tone curve, vignette, grain. Linear light in, sRGB out.
import numpy as np, OpenEXR
from scipy.ndimage import gaussian_filter, zoom
def read(p):
    c={k:v.pixels for q in OpenEXR.File(p,separate_channels=True).parts for k,v in q.channels.items()}; return np.stack([c['ViewLayer.Combined.'+x] for x in 'RGB'],-1).astype(np.float32),c['ViewLayer.Mist.Z'].astype(np.float32)
def blur(x,s):      # wide blurs on a small copy
    k=max(1,int(s/3)); h,w=x.shape[:2]
    if k==1: return gaussian_filter(x,(s,s,0))
    H,W=h//k*k,w//k*k; y=np.pad(x,((0,(-h)%k),(0,(-w)%k),(0,0)),'edge'); y=y.reshape(y.shape[0]//k,k,y.shape[1]//k,k,3).mean((1,3)); y=gaussian_filter(y,(s/k,s/k,0)); return zoom(y,(k,k,1),order=1,grid_mode=True,mode='nearest')[:h,:w]
def tone(c):      # Khronos PBR Neutral keeps the food's own colour; a soft toe and shoulder make it film
    c=np.maximum(c,0); x=c.min(-1,keepdims=True); off=np.where(x<.08,x-6.25*x*x,.04); c=c-off; p=c.max(-1,keepdims=True); a=.76; d=1-a; n=1-d*d/(p+d-a); g=1-1/(.15*(p-n)+1); return np.where(p<a,c,(c*n/np.maximum(p,1e-6))*(1-g)+n*g)
_g={}
def finish(rgb,mist,seed=0,exposure=.94):
    h,w,_=rgb.shape; u=h/810 if w>h else w/640
    if exposure!=1: rgb=rgb*exposure
    haze=np.array([.16,.022,.012],np.float32); a=(1-np.exp(-1.15*np.clip((22*mist-10)/12,0,1)**1.3))[...,None]*.22; rgb=rgb*(1-a)+haze*a      # far things sink into the red of the room
    b=np.maximum(rgb-1.15,0); b=b*np.minimum(1,6/np.maximum(b.max(-1,keepdims=True),1e-6)); rgb=rgb+.16*blur(b,3*u)+.11*blur(b,12*u)+.08*blur(b,42*u)+.05*blur(b*np.array([1,.35,.18],np.float32),16*u)+.018*(blur(rgb,30*u)-rgb)
    yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j].astype(np.float32); rgb=rgb*(1-.34*np.clip((xx*xx*.8+yy*yy*.7),0,1.6)**1.5)[...,None]
    c=np.clip(tone(rgb),0,1); s=np.where(c<=.0031308,12.92*c,1.055*c**(1/2.4)-.055); s=s+.045*np.sin(2*np.pi*(s-.0))*-.85*(1-s*.2)      # a little more contrast in the middle
    l=s.mean(-1,keepdims=True); s=s+np.array([.000,.001,.006])*(1-l)**3+np.array([.006,.003,-.004])*l
    if (h,w) not in _g: r=np.random.default_rng(1); _g[h,w]=gaussian_filter(r.normal(size=(h,w)),.55)*1.9
    n=np.roll(_g[h,w],(seed*37%h,seed*91%w),(0,1))[...,None]; s=s+n*.0038*(1-abs(2*l-1)*.6)
    return (np.clip(s,0,1)*255+.5).astype(np.uint8)
