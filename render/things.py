# Small things for the cards, each on nothing, lit by the same lamp as the box. python things.py PX SPP name...
import sys,os; OUT=os.getcwd(); sys.path.insert(0,OUT); PX,SPP,WANT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3:]
exec(open('scene_final.py').read()); import post,OpenEXR; from PIL import Image as PI
MESH=dict(plum=bpy.data.meshes['plum']); LIDS=[o for o in LID.children]; TIER=[o for o in T1.children if o.data.materials[0] in (BLACK,RED,GOLD)]
KEEP=[(o.data,) for o in LIDS]; BOX=[o.data for o in TIER]
for q in list(S.objects):
    if q.type!='LIGHT': bpy.data.objects.remove(q)
IVORY=mat('ivory',(.90,.82,.66),.34,Coat_Weight=.6,Coat_Roughness=.15); bump(IVORY,noise(IVORY,30,3,'Object',(1,1,.1)).outputs[0],.12,.003)
GLASS=mat('glass',(1,1,1),.0,Transmission_Weight=1.,IOR=1.45); INK=mat('seal ink',(.62,.015,.006),.55); BR=mat('polished brass',(.98,.70,.28),.20,Metallic=1.,Coat_Weight=.3); bump(BR,noise(BR,90,2).outputs[0],.06,.002)
VERM=mat('vermilion',(.60,.020,.010),.18,Coat_Weight=1.,Coat_Roughness=.04); bump(VERM,noise(VERM,3,2).outputs[0],.05,.02)
exec(open('skins.py').read())
def turn(pts,m,parent,n=96,loc=(0,0,0),rot=(0,0,0)): return put(polymesh('t',*loft([np.array([(r*math.cos(a),r*math.sin(a),z) for a in np.linspace(0,TAU,n,endpoint=False)]) for r,z in pts]),m),parent,loc,rot)
def tube(path,rad,m,parent,n=40,squash=1.):
    P=np.array(path,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); up=np.array([0,1.,0]); R=[]
    for p,t,r in zip(P,T,rad): a=np.cross(up,t); a/=np.linalg.norm(a); b=np.cross(t,a); R.append(np.array([p+r*(math.cos(q)*a+squash*math.sin(q)*b) for q in np.linspace(0,TAU,n,endpoint=False)]))
    return put(polymesh('tube',*loft(R,True,True),m),parent)
def onigiri(e):
    r=np.random.default_rng(3); a=np.linspace(0,TAU,120,endpoint=False)
    def tri(t): return .50+.085*np.cos(3*(t-math.pi/2))+.02*np.cos(6*(t-math.pi/2))
    n=5200; t=r.uniform(0,TAU,n); u=r.uniform(-1,1,n); face=r.random(n)<.66; q=np.where(face,np.sqrt(r.random(n)),1.); h=.235*(1-np.clip((q-.55)/.45,0,1)**3*.55); y=np.where(face,np.sign(u)*h,u*.12); k=np.where(face,q,1+.03*(1-u*u)); R=tri(t)*k
    P=np.c_[R*np.cos(t),y,R*np.sin(t)]+r.normal(0,.006,(n,3)); N=np.where(face[:,None],np.c_[.5*q**4*np.cos(t),np.sign(u),.5*q**4*np.sin(t)],np.c_[np.cos(t),u*.5,np.sin(t)]); N/=np.linalg.norm(N,axis=1,keepdims=True); put(rice('oni',r,P,N,.22,1.5),e)
    ring=lambda k,y:np.c_[tri(a)*k*np.cos(a),np.full(120,y),tri(a)*k*np.sin(a)]; put(polymesh('in',*loft([ring(.5,-.215),ring(.86,-.185),ring(.965,-.10),ring(.975,.10),ring(.86,.185),ring(.5,.215)],True,True),RICEIN),e)
    V=[];F=[]; m=60; xs=np.linspace(-.215,.215,25); prof=[(-.262,.06)]+[(-.262,z) for z in np.linspace(.0,-.36,18)]+[(y,-.445-.03*(1-(y/.26)**2)) for y in np.linspace(-.235,.235,12)]+[(.262,z) for z in np.linspace(-.36,.06,18)]
    for j,(y,z) in enumerate(prof):
        for i,x in enumerate(xs): V.append((x*(1+.02*math.sin(j)),y+.004*math.sin(9*x+j),z+.010*math.sin(14*x+1)*(1 if j in(0,1,len(prof)-1) else .3)))
    w=len(xs); F=[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(len(prof)-1) for i in range(w-1)]; o=put(polymesh('band',V,F,NORI),e); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.010
    e.rotation_euler=(math.radians(-12),0,math.radians(24)); return 2.,8,24
def nigiri_(e):
    for m in nig[1]: put(m,e,scale=(1.9,)*3)
    e.rotation_euler=(0,0,math.radians(-52)); return 1.7,0,36
def gunkan(e):
    r=np.random.default_rng(6); a=np.linspace(0,TAU,120,endpoint=False); el=lambda k,z,j=0: np.c_[.50*k*np.cos(a),.34*k*np.sin(a),np.full(120,z)+j*np.sin(5*a)]
    put(polymesh('nori',*loft([el(.97,-.30),el(1.0,-.28),el(1.012,0),el(1.0,.20,.006),el(.985,.205,.006),el(.97,.19,.006),el(.965,-.2)]),NORI),e); put(polymesh('in',*loft([el(.96,-.29),el(.96,.04)],closeB=True),RICEIN),e)
    n=64; rad=.088; p=np.c_[r.uniform(-.4,.4,n),r.uniform(-.24,.24,n),r.uniform(.12,.42,n)]
    for it in range(220):
        p[:,2]-=.003; d=p[:,None]-p[None]; dd=np.linalg.norm(d,axis=2)+np.eye(n)*9; o=np.clip(2*rad*.97-dd,0,None); p+=(d/dd[...,None]*o[...,None]*.38).sum(1); k=np.hypot(p[:,0]/.375,p[:,1]/.215); s=np.where(k>1,1/k,1); lim=p[:,2]<.27; p[:,0]*=np.where(lim,s,1); p[:,1]*=np.where(lim,s,1); p[:,2]=np.maximum(p[:,2],.10)
    p=p[np.hypot(p[:,0]/.50,p[:,1]/.34)<1.05]; n=len(p); v=(SV[None]*rad+p[:,None]).reshape(-1,3); put(mesh('roe',v,(SF[None]+np.arange(n)[:,None,None]*len(SV)).reshape(-1,3),ROE),e)
    of=r.normal(size=(n,3)); of/=np.linalg.norm(of,axis=1,keepdims=True); put(mesh('core',(cv[None]*rad*.26+p[:,None]+of[:,None]*rad*.5).reshape(-1,3),(cf[None]+np.arange(n)[:,None,None]*len(cv)).reshape(-1,3),CORE),e)
    e.rotation_euler=(0,0,math.radians(20)); return 1.5,0,38
def tamago(e):
    for k,(x,y,z,rz,rx) in enumerate([(-.33,.10,.0,.25,-1.05),(.36,-.05,-.02,-.2,-.95),(.02,-.34,.20,.05,-.25)]): put(egg,e,(x,y,z),(rx*0+(.0 if k==2 else 1.25),0,rz),(1.75,1.75,2.6))
    return 1.7,0,36
def roots(e):
    put(lo,e,(-.24,.16,.10),(1.05,.12,.35),(2.1,)*3); put(lo,e,(.34,.28,.0),(.95,-.25,-.5),(1.7,)*3); put(car,e,(.22,-.22,.06),(.75,-.15,.2),(2.1,)*3); put(car,e,(-.34,-.34,-.14),(.35,.25,1.0),(1.6,)*3); return 1.8,0,34
def maki(e):
    for (x,y,z,rx,ry),k in (((-.30,.10,0,.5,-.15),0),((.38,-.02,.0,.34,.42),1)):
        q=empty('r'); q.parent=e; q.location=(x,y,z); q.rotation_euler=(rx,ry,.4+k*1.7); q.scale=(1.75,)*3
        for m in rolls[k+1]: put(m,q)
    return 1.7,0,40
def handset(e):
    x=np.linspace(-1,1,60); P=[(.95*q,0,.34-.30*abs(q)**3.2) for q in x]; tube(P,[.125+.05*abs(q)**2 for q in x],VERM,e,squash=.86)
    for s in (-1,1):
        g=empty('cup'); g.parent=e; g.location=(.92*s,0,.02); g.rotation_euler=(0,-s*.24,0)
        turn([(.001,.20),(.10,.19),(.17,.13),(.215,.03),(.30,-.08),(.335,-.17),(.335,-.21),(.315,-.235),(.27,-.24)],VERM,g); turn([(.338,-.165),(.345,-.172),(.345,-.192),(.338,-.20)],GOLD,g); turn([(.28,-.237),(.25,-.215),(.001,-.20)],BLACK,g)
        for k in range(18): a=k/12*TAU if k<12 else (k-12)/6*TAU; rr_=.17 if k<12 else .085; turn([(.018,-.212),(.018,-.2195),(.001,-.2195)],GOLD,g,12,(rr_*math.cos(a),rr_*math.sin(a),0))
    e.rotation_euler=(math.radians(-38),math.radians(-24),math.radians(20)); return 2.4,0,24
def picked(e):
    v,f=sphere(48,32); q=put(MESH['plum'],e,(0,0,0),(.2,.3,.4),(1.35,)*3)
    for s in (-1,1):
        P=[np.array((s*(.30-.20*t),0,-.10))+t*np.array((.86,.52,1.10)) for t in np.linspace(-.12,1.30,24)]; w=tube(P,[.030+.022*t for t in np.linspace(0,1,24)],BLACK,e); P2=P[18:20]; tube([P[17],P[18]],[.0485,.0495],GOLD,e)
    return 2.3,0,22
def loupe(e):
    turn([(.56,-.045),(.60,-.05),(.625,-.02),(.625,.02),(.60,.05),(.56,.045),(.55,0),(.56,-.045)],BR,e,128); turn([(.555,.0),(.45,.035),(.25,.062),(.001,.075)],GLASS,e,128); turn([(.001,-.075),(.25,-.062),(.45,-.035),(.555,0)],GLASS,e,128)
    g=empty('h'); g.parent=e; g.rotation_euler=(0,math.pi/2,0); turn([(.045,.60),(.05,.66),(.075,.68),(.08,.74),(.06,.76)],BR,g); turn([(.062,.75),(.088,.80),(.098,1.0),(.085,1.35),(.092,1.52),(.07,1.60),(.001,1.62)],BLACK,g); turn([(.0995,.98),(.103,.985),(.103,1.015),(.0995,1.02)],GOLD,g)
    e.rotation_euler=(0,0,math.radians(-38)); return 2.3,0,52
def bell(e):
    turn([(.001,-.36),(.62,-.36),(.66,-.33),(.66,-.27),(.60,-.235),(.30,-.22),(.10,-.20),(.10,-.10)],BLACK,e); turn([(.663,-.315),(.668,-.31),(.668,-.29),(.663,-.285)],GOLD,e); turn([(.555,-.14),(.575,-.13),(.57,-.10)]+[(.55*math.cos(a),-.10+.42*math.sin(a)) for a in np.linspace(.05,1.42,28)]+[(.05,.33)],BR,e,128); turn([(.045,.30),(.045,.40),(.10,.41),(.115,.44),(.10,.475),(.001,.49)],BR,e); return 1.9,0,26
def closed(e):
    for m in BOX: put(m,e,(0,0,0),(0,0,0))
    for (m,) in KEEP: put(m,e,(0,0,H+.002))
    e.rotation_euler=(0,0,math.radians(38)); e.scale=(.62,)*3; return 2.2,0,33
def hanko(e):
    g=empty('g'); g.parent=e; g.location=(.30,.18,.50); g.rotation_euler=(.10,.42,0); turn([(.001,-.50),(.20,-.50),(.215,-.485),(.215,-.40),(.20,.10),(.215,.42),(.19,.50),(.10,.535),(.001,.54)],IVORY,g); turn([(.217,-.50),(.2175,-.41)],INK,g); turn([(.2165,-.36),(.220,-.355),(.219,-.335),(.2155,-.33)],GOLD,g)
    disc=[(.001,0),(.001,.0)]; put(polymesh('card',[(-.62,-.50,-.06),(.62,-.50,-.06),(.62,.50,-.06),(-.62,.50,-.06)],[(0,1,2,3)],PAPER,False),e).modifiers.new('s','SOLIDIFY').thickness=.03
    turn([(.235,-.0585),(.235,-.0560),(.200,-.0560),(.200,-.0585)],INK,e,96,(-.26,-.12,0))
    for k in (.125,): turn([(k,-.0585),(k,-.0560),(k-.035,-.0560),(k-.035,-.0585)],INK,e,96,(-.26,-.12,0))
    turn([(.045,-.0585),(.045,-.0560),(.001,-.0560)],INK,e,48,(-.26,-.12,0)); e.rotation_euler=(0,0,math.radians(18)); return 2.0,0,34
def pin(e):      # hard enamel, brass walls: a lapel pin
    import subprocess; hw,hh,rd=1.0,.40,.16
    def rrx(a,b,r,n=14): return np.array([(sx*(a-r)+r*math.cos(TAU/4*(k+i/n)),sy*(b-r)+r*math.sin(TAU/4*(k+i/n))) for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for i in range(n+1)])
    R=lambda i,z: at(rrx(hw-i,hh-i,rd-i),z)
    put(polymesh('rim',*loft([R(.012,-.05),R(0,-.04),R(0,.045),R(.010,.058),R(.034,.058),R(.044,.046),R(.046,.02)],closeA=True),BR),e); f=R(.044,.040); tm=polymesh('face',*loft([R(.044,.040),R(.09,.044),R(.16,.046)],closeB=True),BLACK); put(tm,e)
    import bpy as _b; had=set(_b.data.objects); _b.ops.import_curve.svg(filepath=OUT+'/shopos-wordmark-white.svg'); cs=[q for q in _b.data.objects if q not in had and q.type=='CURVE']; WH=mat('white enamel',(.95,.94,.92),.18,Coat_Weight=1.)
    for q in cs: q.data.materials.clear(); q.data.materials.append(WH); q.data.extrude=0; q.data.dimensions='2D'; q.data.fill_mode='BOTH'
    _b.context.view_layer.update(); B=np.array([q.matrix_world@Vector(c_) for q in cs for c_ in q.bound_box]); lo_,hi=B.min(0),B.max(0); k=1.42/(hi[0]-lo_[0])
    for q in cs: q.data.extrude=.006/k; q.parent=e; q.scale=[s*k for s in q.scale]; q.location=((q.location[0]-(lo_[0]+hi[0])/2)*k,(q.location[1]-(lo_[1]+hi[1])/2)*k+.0,.050)
    e.rotation_euler=(0,0,0); return 2.2,0,70
exec(open('more.py').read()); exec(open('most.py').read())
ALL=dict(**MORE,**MOST,onigiri=onigiri,nigiri=nigiri_,gunkan=gunkan,tamago=tamago,roots=roots,maki=maki,handset=handset,picked=picked,loupe=loupe,bell=bell,closed=closed,hanko=hanko,pin=pin)
setup(PX,PX,SPP); S.render.film_transparent=True; S.cycles.max_bounces=10; S.cycles.transmission_bounces=8; S.cycles.film_transparent_glass=True; S.render.use_motion_blur=False; S.render.use_persistent_data=False
bounce=put(polymesh('bounce',[(-9,-9,-1.1),(9,-9,-1.1),(9,9,-1.1),(-9,9,-1.1)],[(0,1,2,3)],mat('bounce',(.5,.03,.012),.6),False)); bounce.visible_camera=False
S.render.image_settings.media_type='MULTI_LAYER_IMAGE'; S.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; S.render.image_settings.color_depth='16'; bpy.context.view_layer.use_pass_mist=True
back=area('back',(-2.6,3.6,2.2),(0,0,.1),1.6,150,(1,.80,.55),.5); KEY.data.energy=560
CAM=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(CAM); S.camera=CAM; CAM.data.lens=110
for name in WANT:
    before=set(S.objects); e=empty(name)
    try: size,az,elv=ALL[name](e)
    except Exception as x: print('BAD',name,repr(x),flush=True); continue

    bpy.context.view_layer.update(); obs=[o for o in S.objects if o not in before and o.type in('MESH','CURVE')]
    az,elv=math.radians(az),math.radians(elv); d=Vector((math.sin(az)*math.cos(elv),-math.cos(az)*math.cos(elv),math.sin(elv))); rot=(-d).to_track_quat('-Z','Y'); M=rot.to_matrix(); P=[]
    dg=bpy.context.evaluated_depsgraph_get()
    for o in obs:
        m_=np.array(o.matrix_world); vs=np.array([v.co[:] for v in o.evaluated_get(dg).to_mesh().vertices])
        if len(vs): P.append(vs@m_[:3,:3].T+m_[:3,3])
    P=np.concatenate(P); U=P@np.array(M); lo_,hi=U.min(0),U.max(0); ctr=Vector(M@Vector(((lo_[0]+hi[0])/2,(lo_[1]+hi[1])/2,(lo_[2]+hi[2])/2))); ex=max(hi[0]-lo_[0],hi[1]-lo_[1])*1.08; D=ex*110/36+ (hi[2]-lo_[2])/2; CAM.location=ctr+d*D; CAM.rotation_mode='QUATERNION'; CAM.rotation_quaternion=rot
    S.render.filepath=f'{OUT}/{name}.exr'; bpy.ops.render.render(write_still=True); ch={}
    for q in OpenEXR.File(f'{OUT}/{name}.exr',separate_channels=True).parts:
        for kk,vv in q.channels.items(): ch[kk]=vv.pixels
    al=np.clip(ch['ViewLayer.Combined.A'],0,1); rgb=np.stack([ch['ViewLayer.Combined.'+c_] for c_ in 'RGB'],-1)/np.maximum(al,1e-3)[...,None]
    yy,xx=np.mgrid[-1:1:PX*1j,-1:1:PX*1j]; pic=post.finish((rgb*(al>0)[...,None]/(1-.34*np.clip((xx*xx*.8+yy*yy*.7),0,1.6)**1.5)[...,None]).astype(np.float32),np.zeros_like(al)); PI.fromarray(np.dstack([pic,(al*255+.5).astype(np.uint8)])).save(f'{OUT}/{name}.png'); print('DONE',name,flush=True)
    for o in list(S.objects):
        if o not in before: bpy.data.objects.remove(o)
