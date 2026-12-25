# The six turning cards. The words are cut into the plate: gold laid in black lacquer in front, black lacquer in gold behind. python carve.py PX SPP id... (0a 0b 1a ...)
import sys; ARGS=sys.argv[:]; src=open('kit.py').read(); body=src[:src.index("w=S.world\nfor name")]; body=body.replace("AX,AY,RD=1.6,1.0,.12","AX,AY,RD=2.0,1.0,.12"); exec(body); w=S.world
from PIL import ImageDraw,ImageFont,ImageFilter
from scipy.ndimage import gaussian_filter,distance_transform_edt,map_coordinates
SAY=[(('It’s fine.',),('What would','make it good?')),(('It got','expensive.'),('Compared','to what?')),(('I switched.',),('What happened','that day?')),(('Everyone','says it’s bad.'),('And when','you used it?')),(('I always','buy it.'),('When was','the last time?')),(('My wife','decides.'),('What did','she say?'))]
MW,MH=2400,1200
def stamp(lines):
    big=ImageFont.truetype('lunch.ttf',400); wide=max(big.getlength(t) for t in lines); size=min(400*MW*.80/wide,330 if len(lines)>1 else 400); f=ImageFont.truetype('lunch.ttf',int(size)); im=PI.new('L',(MW,MH)); d=ImageDraw.Draw(im); lh=size*.98; y=MH/2-lh*(len(lines)-1)/2
    for i,t in enumerate(lines): d.text((MW/2,y+i*lh),t,255,font=f,anchor='mm')
    a=np.asarray(im)/255.; b=np.nonzero(a.max(1)>.5)[0]; return np.roll(a,int(MH/2-(b[0]+b[-1])/2),0)
def plate(k,back):
    M=stamp(SAY[k][back]); cut=gaussian_filter(np.clip(distance_transform_edt(M>.5)/16.,0,1),2.2); near=gaussian_filter((M>.5).astype(float),110); near/=near.max(); at_=lambda a,x,y: map_coordinates(a,[(1-y/AY)/2*(MH-1),(x/AX+1)/2*(MW-1)],order=1,mode='nearest')
    if back: base,fill=(1.,.64,.24),(.030,.004,.002); m=mat('leaf',base,.34,Metallic=1.); n_=noise(m,60,4); bump(m,n_.outputs[0],.12,.003)
    else: m=BLACK.copy(); nodes(m)[2].inputs['Base Color'].default_value=(.020,.0035,.0025,1); dust(m,.8)
    PI.fromarray((gaussian_filter((M>.5).astype(np.float32),1.2)*255).astype(np.uint8)).save(f'{OUT}/m{k}{back}.png'); im=bpy.data.images.load(f'{OUT}/m{k}{back}.png'); im.colorspace_settings.name='Non-Color'
    n,l,b=nodes(m); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.5/AX,.5/AY,1); mp.inputs['Location'].default_value=(.5,.5,0); it=n.new('ShaderNodeTexImage'); it.image=im; l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],it.inputs[0])
    g=n.new('ShaderNodeBsdfPrincipled'); 
    for key,v in (dict(zip(['Base Color','Roughness','Coat Weight'],[(.022,.003,.002,1),.35,.3])) if back else {'Base Color':(1.,.72,.34,1),'Metallic':.55,'Roughness':.42,'Emission Color':(1,.66,.28,1),'Emission Strength':.30}).items(): g.inputs[key].default_value=v
    out=n['Material Output']; top=out.inputs[0].links[0].from_socket; mx=n.new('ShaderNodeMixShader'); l.new(it.outputs[0],mx.inputs[0]); l.new(top,mx.inputs[1]); l.new(g.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],out.inputs[0])
    if back:
        from scipy.spatial import cKDTree; C=np.c_[r7.uniform(-AX,AX,900),r7.uniform(-AY,AY,900)]
        for _ in range(12): d=C[:,None]-C[None]; dd=np.hypot(*d.T).T+np.eye(900)*9; C+=(d/dd[...,None]*np.clip(.105-dd,0,None)[...,None]*.4).sum(1)
        tr=cKDTree(C); h=lambda x,y:(-.0030*np.exp(-(tr.query(np.stack([x,y],-1))[0]/.05)**2)+.0025*soft(x,y,9,(3,9)))*(1-.93*np.clip(at_(near,x,y)*2.6,0,1))
    else: h=lambda x,y:.060*(1-(x/(AX-.05))**2)*(1-(y/(AY-.05))**2)+.003*soft(x,y)
    Z=.034 if back else .020; put(polymesh('s',*loft([R(.01,-.10),R(0,-.09),R(0,-.03),R(.010,-.010),R(.03,.0)] if back else [R(.01,-.10),R(0,-.09),R(0,-.035),R(.008,-.014),R(.024,-.002),R(.05,.0)]),m)); grid(m,lambda x,y:h(x,y)-Z*at_(cut,x,y),.03 if back else .05,nx=1500,ny=750)
    if not back: put(polymesh('l',*loft([R(.058,-.001),R(.060,.004),R(.069,.004),R(.071,-.001)]),GOLD))
for a in ARGS[3:]:
    k,back=int(a[0]),a[1]=='b'; name='gold' if back else 'lacquer'
    plate(k,back)
    for s in (-1,1): shoot(name,s); os.replace(f'{OUT}/k_{name}{"" if s<0 else "2"}.png',f'{OUT}/c{a}{"" if s<0 else "2"}.png')
    for q in list(S.objects): bpy.data.objects.remove(q)
