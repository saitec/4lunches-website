import os; from PIL import Image
D='../b/kit/'; tot=0
for n in ['onigiri','nigiri','gunkan','tamago','roots','maki','handset','picked','loupe','bell','closed','hanko']:
    Image.open(n+'.png').resize((640,640),Image.LANCZOS).save(D+n+'.webp',quality=84,method=6,alpha_quality=90)
a=Image.open('pin.png'); a=a.crop(a.getchannel('A').getbbox()); print('pin',a.size); a.thumbnail((640,640),Image.LANCZOS); a.save(D+'pin.webp',quality=88,method=6)
for n in ['lacquer','lacquer2','gold','gold2','paper','paper2','well']:
    a=Image.open('k_'+n+'.png'); a=a.resize((1500,round(1500*a.height/a.width)),Image.LANCZOS) if a.width!=1500 else a; a.save(D+n+'.webp',quality=80,method=6,alpha_quality=80)
a=Image.open('k_tiles.png').resize((1400,1050),Image.LANCZOS); a.save(D+'tiles.webp',quality=80,method=6)
for f in sorted(os.listdir(D)): s=os.path.getsize(D+f); tot+=s; print(f,s//1024,end='  ')
print('\nKB',tot//1024)
