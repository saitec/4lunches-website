# frames -> packs of ten, coarse ones first, so the whole film is there early. New index = 2 x the first render's; the second render has the odd ones.
import sys,os,json,base64,io,glob; from PIL import Image
from concurrent.futures import ProcessPoolExecutor
src,dst=sys.argv[1],sys.argv[2]; N=299
def enc(p): b=io.BytesIO(); Image.open(p).convert('RGB').save(b,'WEBP',quality=80,method=5); return base64.b64encode(b.getvalue()).decode()
def near(p):      # nearness, 1/distance, small: what the live lens needs to know about a frame. Near things grow by a pixel so their edges stay whole.
    import numpy as np, OpenEXR; from scipy.ndimage import grey_dilation, zoom
    m=np.concatenate([q.channels['ViewLayer.Mist.Z'].pixels[None] for q in OpenEXR.File(p[:-3]+'exr',separate_channels=True).parts if 'ViewLayer.Mist.Z' in q.channels])[0].astype(np.float32); n=2/(2+22*m); h,w=n.shape; n=n[:h//3*3,:w//3*3].reshape(h//3,3,w//3,3).max((1,3)); n=grey_dilation(n,(3,3))
    b=io.BytesIO(); Image.fromarray((np.sqrt(n)*255+.5).astype('uint8')).convert('RGB').save(b,'WEBP',quality=72,method=5); return base64.b64encode(b.getvalue()).decode(),round(float(n.mean()),4)
if __name__=='__main__':
    ex=ProcessPoolExecutor(3); tot=0
    for kind,name in (('W','wide'),('T','tall')):
        path=lambda k: f'{src}/{kind}/{k//2:03d}.png' if k%2==0 else f'{src}/{kind}2/{k:03d}.png'
        order=[298]
        for step in (32,16,8,4,2,1): order+=[k for k in range(0,N,step) if k not in order]
        order=[k for k in order if os.path.exists(path(k))]; data=list(ex.map(enc,map(path,order))); deep=list(ex.map(near,map(path,order))); n=0
        for f in glob.glob(f'{dst}/{name}-[0-9]*.json'): os.remove(f)
        for a in range(0,len(order),10): s=json.dumps({'k':order[a:a+10],'d':data[a:a+10],'z':[x[0] for x in deep[a:a+10]],'m':[x[1] for x in deep[a:a+10]]}); open(f'{dst}/{name}-{n:02d}.json','w').write(s); tot+=len(s); n+=1
        q=f'{dst}/line-{name}.json'; j=json.load(open(q)); j['packs']=n; json.dump(j,open(q,'w'),separators=(',',':'))
        Image.open(path(0)).convert('RGB').save(f'{dst}/{name}-first.jpg',quality=88,progressive=True); print(name,len(order),'frames',n,'packs')
    print(round(tot/1e6,1),'MB')
