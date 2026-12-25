# The surfaces the page is made of, seen from straight above. python kit.py PX SPP name... ; each slab is lit twice, from the left and from the right, so the page can move the light.
import sys,os; OUT=os.getcwd(); sys.path.insert(0,OUT); PX,SPP,WANT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3:]
exec(open('scene_final.py').read()); import post,OpenEXR; from PIL import Image as PI
for q in list(S.objects): bpy.data.objects.remove(q)
def rr(ax,ay,r,n=16): return np.array([(sx*(ax-r)+r*math.cos(TAU/4*(k+i/n)),sy*(ay-r)+r*math.sin(TAU/4*(k+i/n))) for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for i in range(n+1)])
AX,AY,RD=1.6,1.0,.12
R=lambda i,z,ax=AX,ay=AY,rd=RD: at(rr(ax-i,ay-i,max(rd-i,.02)),z)
def grid(m,top,inset,name='top',nx=420,ny=262):      # a finely cut top, so that relief is real
    X,Y=np.meshgrid(np.linspace(-1,1,nx),np.linspace(-1,1,ny)); ax,ay,r=AX-inset,AY-inset,max(RD-inset,.02); x,y=X*ax,Y*ay
    qx,qy=np.maximum(np.abs(x)-(ax-r),0),np.maximum(np.abs(y)-(ay-r),0); d=np.hypot(qx,qy); k=np.where(d>r,r/np.maximum(d,1e-9),1); x=np.sign(x)*(np.minimum(np.abs(x),ax-r)+qx*k); y=np.sign(y)*(np.minimum(np.abs(y),ay-r)+qy*k)
    z=top(x,y); a=np.arange(nx*(ny-1)).reshape(ny-1,nx)[:,:-1].ravel(); return put(mesh(name,np.stack([x,y,z],-1).reshape(-1,3),np.stack([a,a+1,a+nx+1,a+nx],1),m))
def dust(m,amount):      # gold dust shaken over wet lacquer, thicker at one end
    n,l,b=nodes(m); tc=n.new('ShaderNodeTexCoord'); vo=n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=78; l.new(tc.outputs['Object'],vo.inputs['Vector']); no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.7; no.inputs['Detail'].default_value=5; l.new(tc.outputs['Object'],no.inputs['Vector'])
    s=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],s.inputs[0]); M=lambda op,*a:(lambda q:(setattr(q,'operation',op),[l.new(x,q.inputs[i]) if hasattr(x,'links') else setattr(q.inputs[i],'default_value',x) for i,x in enumerate(a)],q.outputs[0])[-1])(n.new('ShaderNodeMath'))
    far=M('MULTIPLY_ADD',s.outputs['X'],.16,M('MULTIPLY',s.outputs['Y'],-.24)); th=M('MULTIPLY',M('MAXIMUM',M('ADD',M('ADD',no.outputs[0],far),-.52),0.),amount); sz=n.new('ShaderNodeSeparateColor'); l.new(vo.outputs['Color'],sz.inputs[0]); on=M('MULTIPLY',M('LESS_THAN',vo.outputs['Distance'],M('MULTIPLY_ADD',sz.outputs[1],.22,.10)),M('LESS_THAN',sz.outputs[0],th))
    g=n.new('ShaderNodeBsdfPrincipled'); g.inputs['Base Color'].default_value=(1,.66,.25,1); g.inputs['Metallic'].default_value=.9; g.inputs['Roughness'].default_value=.3; g.inputs['Emission Color'].default_value=(1,.55,.18,1); g.inputs['Emission Strength'].default_value=.10
    mx=n.new('ShaderNodeMixShader'); l.new(on,mx.inputs[0]); l.new(b.outputs[0],mx.inputs[1]); l.new(g.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0])
r7=np.random.default_rng(12)
def soft(x,y,k=9,f=(2,7),a=1.):
    z=0
    for _ in range(k): d=r7.normal(size=2); d/=np.linalg.norm(d); z=z+np.sin((x*d[0]+y*d[1])*r7.uniform(*f)+r7.uniform(0,6.28))
    return z*a/k
def lacquer():
    m=BLACK.copy(); nodes(m)[2].inputs['Base Color'].default_value=(.020,.0035,.0025,1); dust(m,1.5)
    put(polymesh('s',*loft([R(.01,-.10),R(0,-.09),R(0,-.035),R(.008,-.014),R(.024,-.002),R(.05,.0)]),m)); grid(m,lambda x,y: .070*(1-(x/(AX-.05))**2)*(1-(y/(AY-.05))**2)+.0045*soft(x,y),.05)
    put(polymesh('l',*loft([R(.058,-.001),R(.060,.004),R(.069,.004),R(.071,-.001)]),GOLD))
def gold():      # squares of leaf laid by hand over a hammered plate
    m=mat('leaf',(1.,.62,.20),.30,Metallic=1.); n,l,b=nodes(m); t=noise(m,7,6); rp=ramp(m,t.outputs[0],[(.3,(.86,.44,.11)),(.7,(1.,.68,.27))]); link(m,rp.outputs[0],'Base Color'); f=noise(m,60,4); mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.24; mr.inputs['To Max'].default_value=.46; l.new(f.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],b.inputs['Roughness']); bump(m,f.outputs[0],.22,.004)
    C=np.c_[r7.uniform(-AX,AX,900),r7.uniform(-AY,AY,900)]
    for _ in range(12):
        d=C[:,None]-C[None]; dd=np.hypot(*d.T).T+np.eye(900)*9; C+=(d/dd[...,None]*np.clip(.095-dd,0,None)[...,None]*.4).sum(1)
    from scipy.spatial import cKDTree; tr=cKDTree(C)
    def top(x,y):
        dd,_=tr.query(np.stack([x,y],-1),k=2); h=-.0042*np.exp(-(dd[...,0]/.044)**2); s=.50; gx,gy=(x+.13+.012*np.sin(3*y))%s,(y+.09+.012*np.sin(4*x))%s; seam=np.minimum(np.minimum(gx,s-gx),np.minimum(gy,s-gy)); return h+.0030*soft(x,y,9,(4,12))+.0022*np.exp(-(seam/.009)**2)
    put(polymesh('s',*loft([R(.01,-.10),R(0,-.09),R(0,-.03),R(.010,-.010),R(.03,.0)]),m)); grid(m,top,.03,nx=620,ny=390)
def paper():     # washi, with its long fibres
    m=mat('washi',(.93,.87,.74),.86,Sheen_Weight=.3); t=noise(m,5,8); link(m,ramp(m,t.outputs[0],[(.3,(.86,.77,.62)),(.7,(.96,.91,.80))]).outputs[0],'Base Color'); bump(m,noise(m,46,7).outputs[0],.55,.012)
    w=lambda i,z: (lambda p: p+np.c_[.006*np.sin(p[:,0]*31+p[:,1]*17),.006*np.sin(p[:,1]*37+p[:,0]*13),0*p[:,0]])(R(i,z)); put(polymesh('s',*loft([w(.02,-.05),w(0,-.045),w(0,-.012),w(.012,-.002),w(.04,0)]),m)); grid(m,lambda x,y: .005*soft(x,y,9,(1.5,6)),.038)
    fb=mat('fibre',(.86,.76,.58),.8); fl=mat('fleck',(.92,.55,.16),.32,Metallic=1.)
    for k in range(120):
        c=r7.uniform(-1,1,2)*(AX-.10,AY-.10); a=r7.uniform(0,TAU); L=r7.uniform(.05,.22); b_=r7.normal(0,2.2); P=[]
        for t_ in np.linspace(0,1,14): a+=b_*L/14+r7.normal(0,.05); c=c+np.array([math.cos(a),math.sin(a)])*L/14; P.append((c[0],c[1],a))
        if max(abs(p[0]) for p in P)>AX-.04 or max(abs(p[1]) for p in P)>AY-.04: continue
        th=r7.uniform(.0007,.0016); V=[]; [V.extend([(x-th*math.sin(q),y+th*math.cos(q),.0085),(x,y,.0110),(x+th*math.sin(q),y-th*math.cos(q),.0085)]) for x,y,q in P]; put(polymesh('f',V,[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(13) for j in (0,1)],fb))
def well():      # a compartment: lacquer rim, gold line, red floor
    put(polymesh('s',*loft([R(.012,-.02),R(0,-.01),R(0,.13),R(.008,.146),R(.020,.15),R(.060,.15),R(.070,.146),R(.074,.13),R(.078,.02),R(.095,.0)]),BLACK)); put(polymesh('l',*loft([R(.034,.149),R(.035,.1535),R(.045,.1535),R(.046,.149)]),GOLD))
    m=RED.copy(); nodes(m)[2].inputs['Base Color'].default_value=(.20,.010,.006,1); grid(m,lambda x,y:.004*soft(x,y),.094)
def lid():       # the lid, turned over: a thick lacquer wall, the step that grips the box, a glossy red ceiling with one gold line
    global RD; k=RD; RD=.20; Q=lambda i,z: at(rr(AX-i,AY-i,max(RD-i*.72,.05)),z)
    put(polymesh('s',*loft([Q(.014,-.06),Q(0,-.04),Q(0,.30),Q(.006,.326),Q(.020,.340),Q(.074,.340),Q(.086,.334),Q(.092,.318),Q(.094,.232),Q(.100,.222),Q(.128,.220),Q(.134,.214),Q(.138,.196),Q(.150,.05),Q(.168,.012),Q(.200,.0)]),BLACK))
    put(polymesh('l',*loft([Q(.040,.339),Q(.0415,.3445),Q(.0525,.3445),Q(.054,.339)]),GOLD)); put(polymesh('l2',*loft([Q(.108,.220),Q(.1095,.2245),Q(.1175,.2245),Q(.119,.220)]),GOLD))
    m=RED.copy(); nodes(m)[2].inputs['Base Color'].default_value=(.27,.012,.007,1); grid(m,lambda x,y:.010*soft(x,y,9,(1,4)),.150); put(polymesh('l3',*loft([Q(.262,.0),Q(.263,.0115),Q(.270,.0115),Q(.271,.0)]),GOLD)); RD=k
def tiles():     # 4 by 3, and the same again all round, so it repeats without a seam
    p=.8; g=.028; n=26; u=np.linspace(-1,1,n+1); X,Y=np.meshgrid(u,u); edge=np.clip((1-np.abs(X)**9)*(1-np.abs(Y)**9),0,1)**.42; V=[];F=[]; q=np.arange(n*(n+1)).reshape(n,n+1)[:,:-1].ravel(); quad=np.stack([q,q+1,q+n+2,q+n+1],1); k=0
    kinds={(a,b):(r7.uniform(.982,1.,2),r7.normal(0,.012,2),r7.uniform(.012,.030),r7.uniform(0,6.28,4)) for a in range(4) for b in range(3)}
    for a in range(-1,5):
        for b in range(-1,4):
            w,t_,bow,ph=kinds[a%4,b%3]; w=w*(p-g)/2; z=.07*edge+bow*(1-X**2)*(1-Y**2)+.006*np.sin(2.1*X+ph[0])*np.sin(2.4*Y+ph[1])+.003*np.sin(4.7*X+ph[2]+Y*2)+t_[0]*X*w[0]+t_[1]*Y*w[1]; V.append(np.stack([(a-1.5)*p+X*w[0],(b-1)*p+Y*w[1],z],-1).reshape(-1,3)); F.append(quad+k); k+=(n+1)**2
    put(mesh('tiles',np.concatenate(V),np.concatenate(F),TILE)); put(polymesh('grout',[(-4,-4,.02),(4,-4,.02),(4,4,.02),(-4,4,.02)],[(0,1,2,3)],GROUT,False))
def shoot(name,side):
    T=name=='tiles'; W_,H_=(3.2,2.4) if T else (2*AX+.04,2*AY+.04); S.render.image_settings.media_type='IMAGE'; setup(PX,round(PX*H_/W_),SPP); S.render.film_transparent=True; S.render.use_motion_blur=False; w.node_tree.nodes['Background'].inputs[1].default_value=0.13 if T else .10
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.type='ORTHO'; cam.ortho_scale=W_; co.location=(0,0,9)
    ls=[]
    if T: ls=[area('k',(-14,16,26),(0,0,0),9,5200,(1,.93,.85)),area('f',(18,-8,20),(0,0,0),6,1500,(1,.85,.7))]
    else:
        s=side; ls=[area('k',(s*3.6,3.4,5.0),(s*.3,.1,0),1.5,dict(gold=210,paper=430,well=420,lid=560,lacquer=480)[name],(1,.90,.78)),area('sheen',(s*1.9,1.7,9.5),(s*.9,.75,0),2.3,dict(gold=60,paper=0.01,well=60,lid=22,lacquer=4.5)[name],(1,.80,.62),1.0),area('edge',(-s*4.5,-2.6,2.2),(0,0,0),1.2,70,(1,.55,.30))]
    S.render.image_settings.media_type='MULTI_LAYER_IMAGE'; S.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; S.render.image_settings.color_depth='16'; bpy.context.view_layer.use_pass_mist=True; f=f'{OUT}/k_{name}{"" if T or side<0 else "2"}'; S.render.filepath=f+'.exr'; bpy.ops.render.render(write_still=True); ch={}
    for q in OpenEXR.File(f+'.exr',separate_channels=True).parts:
        for kk,vv in q.channels.items(): ch[kk]=vv.pixels
    al=np.clip(ch['ViewLayer.Combined.A'],0,1); rgb=np.stack([ch['ViewLayer.Combined.'+c_] for c_ in 'RGB'],-1)/np.maximum(al,1e-3)[...,None]; h_,w_=al.shape; yy,xx=np.mgrid[-1:1:h_*1j,-1:1:w_*1j]; vig=(1-.34*np.clip((xx*xx*.8+yy*yy*.7),0,1.6)**1.5)[...,None]
    if T: rgb=np.pad(rgb,((64,64),(64,64),(0,0)),'wrap')
    pic=post.finish((rgb/(1 if T else vig)).astype(np.float32),np.zeros(rgb.shape[:2],np.float32)) if not T else post.finish(rgb.astype(np.float32),np.zeros(rgb.shape[:2],np.float32))[64:-64,64:-64]
    (PI.fromarray(pic) if T else PI.fromarray(np.dstack([pic,(al*255+.5).astype(np.uint8)]))).save(f+'.png'); print('DONE',f,flush=True)
    for q in ls+[co]: bpy.data.objects.remove(q)
w=S.world
for name in WANT:
    globals()[name](); [shoot(name,s) for s in ((-1,) if name in('tiles','well') else (-1,1))]
    for q in list(S.objects): bpy.data.objects.remove(q)
