import numpy as np; from PIL import Image
N=[('2','Nestlé'),('4','Meta'),('5','Unilever'),('9','Oreo'),('7','Tanishq'),('3','Extramarks'),('6','ZEE5'),('8','82°E'),('10','Star Sports'),('11','Stayfree'),('18','M·A·C'),('20','boAt'),('16','Duolingo'),('21','Nokia'),('13','Healthify'),('17','Fastrack'),('19','Mentos'),('14','Urban Company'),('15','Dharma Productions'),('12','Aamir Khan Productions')]
if __name__=='__main__':
    ims=[]
    for f,_ in N:
        a=np.asarray(Image.open(f'../site4l/logos/{f}.png').convert('RGBA')).astype(float)/255; m=a[...,:3].max(-1); m=np.clip((m-.38)/.27,0,1); m=m*m*(3-2*m)*a[...,3]
        m[m<.12]=0; ys,xs=np.where(m>.3); m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]; h,w=m.shape
        W,H=1000,800; k=min((W*H*.20/(w*h))**.5, W*.74/w, H*.66/h); im=Image.fromarray((m*255).astype('uint8')).resize((round(w*k),round(h*k)),Image.LANCZOS); c=Image.new('L',(W,H)); c.paste(im,((W-im.width)//2,(H-im.height)//2)); c.save(f'logo-{f}.png'); ims.append(c.resize((250,200)))
    s=Image.new('L',(7*250,3*200)); [s.paste(i,(n%7*250,n//7*200)) for n,i in enumerate(ims)]; s.save('ls.png')
