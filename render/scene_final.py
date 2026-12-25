import bpy, numpy as np, math, os
HDRI=os.path.join(bpy.utils.system_resource('DATAFILES'),'studiolights/world/')+os.environ.get('HDRI','interior')+'.exr'; HTURN=float(os.environ.get('HTURN','0')); HPOWER=float(os.environ.get('HPOWER','.16'))
from mathutils import Matrix, Vector
TAU=2*math.pi; W=1.0; H=.62; T=.055; R=.17; FLOOR=.05
S=bpy.context.scene
for o in list(S.objects): bpy.data.objects.remove(o)

# ---------------------------------------------------------------- materials
def mat(name, color=(.8,.8,.8), rough=.5, **k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough
    for n,v in k.items(): b.inputs[n.replace('_',' ')].default_value=v
    return m
def nodes(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def noise(m, scale, detail=3, coord='Object', stretch=(1,1,1)):
    n,l,b=nodes(m); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=detail
    l.new(tc.outputs[coord],mp.inputs[0]); l.new(mp.outputs[0],t.inputs['Vector']); return t
def ramp(m, src, stops):
    n,l,b=nodes(m); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=(*c,1)
    l.new(src,r.inputs[0]); return r
def bump(m, src, strength, dist=.01):
    n,l,b=nodes(m); x=n.new('ShaderNodeBump'); x.inputs['Strength'].default_value=strength; x.inputs['Distance'].default_value=dist; l.new(src,x.inputs['Height']); l.new(x.outputs[0],b.inputs['Normal']); return x
def link(m,a,to): m.node_tree.links.new(a,nodes(m)[2].inputs[to])
sss=lambda w,r,s: dict(Subsurface_Weight=w,Subsurface_Radius=r,Subsurface_Scale=s)

BLACK=mat('urushi black',(.006,.005,.005),.16,Coat_Weight=1.,Coat_Roughness=.03)
RED=mat('urushi red',(.42,.018,.010),.40,Specular_IOR_Level=.07)
for m in (BLACK,RED): bump(m,noise(m,3.2,2).outputs[0],.05,.02)
GOLD=mat('gold',(.95,.66,.27),.30,Metallic=.72,Emission_Color=(1,.60,.20,1),Emission_Strength=.13); bump(GOLD,noise(GOLD,160,2).outputs[0],.12,.002)
RICE=mat('rice',(.95,.935,.89),.30,Coat_Weight=.3,Coat_Roughness=.2)
_n,_l,_b=nodes(RICE); _tr=_n.new('ShaderNodeBsdfTranslucent'); _tr.inputs[0].default_value=(.98,.95,.88,1); _mx=_n.new('ShaderNodeMixShader'); _mx.inputs[0].default_value=.30; _l.new(_b.outputs[0],_mx.inputs[1]); _l.new(_tr.outputs[0],_mx.inputs[2]); _l.new(_mx.outputs[0],_n['Material Output'].inputs[0])
RICEIN=mat('rice under',(.88,.85,.76),.7)
PLUM=mat('plum',(.40,.012,.016),.30,**sss(.15,(1,.12,.08),.03),Coat_Weight=.8,Coat_Roughness=.12)
t=noise(PLUM,7,5); r=ramp(PLUM,t.outputs[0],[(.3,(.26,.004,.012)),(.7,(.58,.035,.025))]); link(PLUM,r.outputs[0],'Base Color'); bump(PLUM,t.outputs[0],.9,.045)
ROE=mat('roe',(1.,.20,.018),.03,Transmission_Weight=.62,IOR=1.36,Coat_Weight=1.,Coat_Roughness=.02,Emission_Color=(1,.14,.005,1),Emission_Strength=.10)
CORE=mat('roe core',(.85,.05,.01),.3); CORE.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.10,.01,1); CORE.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.25
EGG=mat('egg',(.93,.60,.10),.42,**sss(.18,(1,.7,.2),.05),Coat_Weight=.25,Coat_Roughness=.25)
BEAN=mat('bean',(.27,.50,.055),.30,**sss(.18,(.5,1,.15),.05),Coat_Weight=.6,Coat_Roughness=.12)
t=noise(BEAN,5,2); r=ramp(BEAN,t.outputs[0],[(.3,(.13,.34,.018)),(.75,(.30,.50,.04))]); link(BEAN,r.outputs[0],'Base Color')
CARROT=mat('carrot',(.92,.23,.018),.34,**sss(.18,(1,.35,.08),.05),Coat_Weight=.5,Coat_Roughness=.15)
t=noise(CARROT,14,3); r=ramp(CARROT,t.outputs[0],[(.3,(.78,.10,.005)),(.7,(.95,.22,.012))]); link(CARROT,r.outputs[0],'Base Color'); bump(CARROT,t.outputs[0],.2,.01)
LOTUS=mat('lotus',(.86,.74,.50),.36,**sss(.18,(1,.8,.5),.05),Coat_Weight=.5,Coat_Roughness=.15); bump(LOTUS,noise(LOTUS,22,3).outputs[0],.2,.01)
NORI=mat('nori',(.012,.022,.012),.42,Coat_Weight=.35,Coat_Roughness=.3); t=noise(NORI,16,5); r=ramp(NORI,t.outputs[0],[(.3,(.004,.009,.005)),(.75,(.028,.045,.020))]); link(NORI,r.outputs[0],'Base Color'); bump(NORI,t.outputs[0],.7,.02)
CUKE=mat('cucumber',(.36,.60,.12),.25,**sss(.2,(.7,1,.4),.05),Coat_Weight=.6,Coat_Roughness=.1)
SKIN=mat('cucumber skin',(.03,.13,.02),.35)
BARAN=mat('baran',(.05,.36,.07),.38,Transmission_Weight=.25)
SESAME=mat('sesame',(.012,.010,.009),.4)
def salmon(name,scale):
    m=mat(name,(.95,.26,.07),.24,**sss(.18,(1,.3,.12),.05),Coat_Weight=.8,Coat_Roughness=.10); n,l,b=nodes(m)
    tc=n.new('ShaderNodeTexCoord'); w=n.new('ShaderNodeTexWave'); w.bands_direction='DIAGONAL'; w.inputs['Scale'].default_value=scale; w.inputs['Distortion'].default_value=5.5; w.inputs['Detail'].default_value=3.5; w.inputs['Detail Scale'].default_value=1.1; w.inputs['Detail Roughness'].default_value=.62
    l.new(tc.outputs['Object'],w.inputs['Vector']); r=ramp(m,w.outputs[1],[(0,(.90,.13,.018)),(.70,(.93,.17,.028)),(.88,(.95,.36,.14)),(.97,(.97,.60,.36))]); link(m,r.outputs[0],'Base Color'); bump(m,w.outputs[1],.18,.012); return m
FISH=salmon('salmon',2.7); FISH2=salmon('salmon small',9)
for _m,_c in ((CUKE,[(.3,(.28,.52,.07)),(.7,(.50,.68,.20))]),(PLUM,None)):
    if _c: _t=noise(_m,34,4,'Object',(1,1,.2)); link(_m,ramp(_m,_t.outputs[0],_c).outputs[0],'Base Color'); bump(_m,_t.outputs[0],.35,.006)

# ---------------------------------------------------------------- meshes
def mesh(name, v, f, m, smooth=True):
    me=bpy.data.meshes.new(name); v=np.asarray(v,np.float32); f=np.asarray(f,np.int32)
    me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); k=f.shape[1]; me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32)); me.update(calc_edges=True); me.validate()
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    me.materials.append(m); return me
def put(me, parent=None, loc=(0,0,0), rot=(0,0,0), scale=(1,1,1), name=None):
    o=bpy.data.objects.new(name or me.name,me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=scale; o.parent=parent; return o
def empty(name): o=bpy.data.objects.new(name,None); S.collection.objects.link(o); return o
def bevel(o,w=.01,seg=3): b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6; b.harden_normals=False; return o
def rrect(w,r,n=10):
    p=[]
    for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for i in range(n+1): a=TAU/4*(k+i/n); p.append((sx*(w-r)+r*math.cos(a),sy*(w-r)+r*math.sin(a)))
    return np.array(p)
def loft(rings, closeA=False, closeB=False):
    n=len(rings[0]); v=np.concatenate(rings); f=[]
    for k in range(len(rings)-1):
        for i in range(n): j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    v=list(map(tuple,v))
    for close,k,flip in ((closeA,0,1),(closeB,len(rings)-1,0)):
        if close:
            c=len(v); q=rings[k]; v.append(tuple(np.mean(q,0)))
            for i in range(0,n,1): j=(i+1)%n; f.append((k*n+i,k*n+j,c,c) if not flip else (k*n+j,k*n+i,c,c))
    return v,f
def polymesh(name,v,f,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],[tuple(dict.fromkeys(q)) for q in f]); me.update()
    if smooth:
        for p in me.polygons: p.use_smooth=True
    me.materials.append(m); return me
at=lambda p,z: np.c_[p,np.full(len(p),z)]

def sphere(nu=12,nv=8):
    v=[(0,0,1)]+[(math.sin(math.pi*j/nv)*math.cos(TAU*i/nu),math.sin(math.pi*j/nv)*math.sin(TAU*i/nu),math.cos(math.pi*j/nv)) for j in range(1,nv) for i in range(nu)]+[(0,0,-1)]
    f=[]
    for i in range(nu): k=(i+1)%nu; f.append((0,1+i,1+k)); b=1+(nv-2)*nu; f.append((len(v)-1,b+k,b+i))
    for j in range(nv-2):
        for i in range(nu): k=(i+1)%nu; a=1+j*nu; f+= [(a+i,a+nu+i,a+nu+k),(a+i,a+nu+k,a+k)]
    return np.array(v),np.array(f)
GV,GF=sphere(10,8)
def grainshape():
    v=GV.copy(); x=v[:,2].copy(); r=v[:,:2]*(1-.12*x[:,None]); g=np.c_[x*.0325,r[:,0]*.0132,r[:,1]*.0122]; g[:,2]-= .0035*(x**2); g[:,1]-=.0025*np.exp(-((x-.75)/.2)**2); return g
GRAIN=grainshape()
def scatter(shape,faces,pos,X,N,size):
    X=X/np.linalg.norm(X,axis=1,keepdims=True); Y=np.cross(N,X); Y/=np.linalg.norm(Y,axis=1,keepdims=True); Z=np.cross(X,Y); M=np.stack([X,Y,Z],2)
    v=np.einsum('nij,vj->nvi',M,shape)*size[:,None,None]+pos[:,None,:]; k=len(shape); f=faces[None]+np.arange(len(pos))[:,None,None]*k
    return v.reshape(-1,3),f.reshape(-1,3)
def rice(name,rng,pos,nrm,loose=.28,size=1.):
    n=len(pos); d=rng.normal(size=(n,3)); d-=nrm*(d*nrm).sum(1,keepdims=True); d/=np.linalg.norm(d,axis=1,keepdims=True); d+=nrm*rng.normal(0,loose,(n,1)); N=nrm+rng.normal(0,.35,(n,3))
    v,f=scatter(GRAIN,GF,pos,d,N,rng.uniform(.86,1.1,n)*size); return mesh(name,v,f,RICE)

rng=np.random.default_rng(4)
IN=W-T
# ---------------------------------------------------------------- the box
def waves(place,ok,box,_n,rr=.17,th0=.0062):
    # seigaiha: waves, which are also rings of sound
    V=[];F=[]
    for j in range(int(box[2]/rr*2)-3,int(box[3]/rr*2)+2):
        for i in range(int(box[0]/rr/2)-2,int(box[1]/rr/2)+3):
            cx=i*2*rr+(j%2)*rr; cy=j*rr*.5
            for q,rad in enumerate((rr*.975,rr*.76,rr*.545,rr*.33)):
                th=th0 if q==0 else th0*.62; pts=[]
                for a in np.linspace(0,math.pi,41):
                    x=cx+rad*math.cos(a); y=cy+rad*math.sin(a); hid=any(math.hypot(x-cx-dx,y-cy-dy)<rr and y>=cy+dy-1e-6 for dx,dy in ((-rr,-rr*.5),(rr,-rr*.5),(0,-rr),(-2*rr,-rr),(2*rr,-rr),(-rr,-1.5*rr),(rr,-1.5*rr)))
                    pts.append((x,y,not hid and ok(x,y),a))
                for p,s in zip(pts,pts[1:]):
                    if p[2] and s[2]:
                        k=len(V)
                        for (x,y,_,a) in (p,s):
                            for u in (-1,1): V.append(place(x+u*th*math.cos(a),y+u*th*math.sin(a)))
                        F.append((k,k+1,k+3,k+2))
    return polymesh('waves',V,F,GOLD)
def around(s):      # along the left side, round the corner, along the front
    w=W+.0018; c=W-R; q=R*TAU/4
    if s<-q/2: return (-w,-c-(s+q/2))
    if s>q/2: return (-c+(s-q/2),-w)
    a=(s+q/2)/R; return (-c-(R+.0018)*math.cos(a),-c-(R+.0018)*math.sin(a))
def tier(name):
    e=empty(name); o=lambda w,z,r: at(rrect(w,r),z)
    out=polymesh('shell',*loft([o(W-.03,0,R-.03),o(W-.008,.008,R-.008),o(W,.03,R),o(W,H-.03,R),o(W-.006,H-.008,R-.006),o(W-.02,H,R-.02),o(IN+.012,H,R-T+.012)],closeA=True),BLACK)
    inn=polymesh('lining',*loft([o(IN+.012,H,R-T+.012),o(IN,H-.012,R-T),o(IN,FLOOR+.05,R-T),o(IN-.015,FLOOR+.015,R-T),o(IN-.05,FLOOR,R-T-.02)],closeB=True),RED)
    put(out,e); put(inn,e)
    c=rrect(W+.0008,R); g=polymesh('line',*loft([at(c,H-.055),at(rrect(W+.0022,R),H-.052),at(rrect(W+.0022,R),H-.044),at(c,H-.041)]),GOLD); put(g,e); up=(4-int(name[1]))*H
    put(waves(lambda x,y:(*around(x),y-up),lambda x,y: up+.03<y<up+H-.065 and abs(x)<TAU/8*R+2*(W-R)-.02 and y<1.05+.42*math.sin(1.5*x+.6)+.10*math.sin(4.1*x),(-1.75,1.75,up-.2,up+H+.2),None),e); return e
def lid():
    e=empty('lid'); o=lambda w,z,r: at(rrect(w,r),z); w=W+.012
    put(polymesh('lid',*loft([o(w-.05,-.0,R-.05),o(w-.004,.0,R),o(w,.012,R),o(w,.12,R),o(w-.012,.150,R-.008),o(w-.045,.168,R-.03),o(w-.20,.180,R-.05),o(w-.55,.186,.12)],closeB=True),BLACK),e)
    put(polymesh('lid in',*loft([o(w-.05,0,R-.05),o(w-.07,.09,R-.05)],closeB=True),RED),e)
    put(polymesh('line',*loft([at(rrect(w+.0008,R),.030),at(rrect(w+.0024,R),.034),at(rrect(w+.0024,R),.044),at(rrect(w+.0008,R),.048)]),GOLD),e)
    w0=w-.075; top=lambda x,y: .1885-.0085*np.clip((max(abs(x),abs(y))-(w-.55))/.35,0,1)
    put(waves(lambda x,y:(x,y,float(top(x,y))), lambda x,y: max(abs(x),abs(y))<w0 and math.hypot(max(0,abs(x)-(w0-.10)),max(0,abs(y)-(w0-.10)))<.10 and -.55*x-.80*y>-.10+.14*math.sin(2.6*x-1.2), (-1.1,1.1,-1.1,1.1), (0,0,1)),e)
    return e

def bed(half,z,n,mound=.0,r=.1):
    k=int(math.sqrt(n)); g=(np.stack(np.meshgrid(np.arange(k),np.arange(k)),-1).reshape(-1,2)+rng.uniform(0,1,(k*k,2)))/k*2-1; p=g*half
    q=np.maximum(np.abs(p)-(half-r),0); p=p[np.hypot(q[:,0],q[:,1])<r]; return p

T1,T2,T3,T4=[tier(f't{i}') for i in (1,2,3,4)]; LID=lid()
# 1: rice, and one plum
half=IN-.02; surf=lambda p: H-.13+.045*(1-(p[:,0]/half)**4)*(1-(p[:,1]/half)**4)+.012*np.sin(5*p[:,0]+1)*np.cos(4*p[:,1])
P=[];
for l in range(4):
    p=bed(half-.02,0,3400,r=.12); P.append(np.c_[p,surf(p)-.020*l+rng.normal(0,.007,len(p))])
P=np.concatenate(P); d=np.hypot(P[:,0],P[:,1]); P[:,2]-=.05*np.exp(-(d/.16)**4); put(rice('rice bed',rng,P,np.tile([0,0,1.],(len(P),1))),T1)
g=at(rrect(half,.12),H-.21); put(polymesh('under',*loft([at(rrect(half,.12),FLOOR),g],closeB=True),RICEIN),T1)
v,f=sphere(64,40); v=v*np.array([1,1.04,.84]); a=np.arctan2(v[:,1],v[:,0]); v*= (1-.055*np.exp(-((a-.6)/.16)**2)*(1-abs(v[:,2]))**.5)[:,None]; r3=np.random.default_rng(9)
for _ in range(26): n=r3.normal(size=3); n/=np.linalg.norm(n); v*=(1+.010*np.sin(v@n*r3.uniform(5,16)+r3.uniform(0,6)))[:,None]
put(mesh('plum',v*.215,f,PLUM),T1,(0,0,H-.015),(0,.1,.5))

# 2: four kinds of people, four kinds of food
def wall(e,w,d,x,y): return bevel(put(polymesh('wall',[(sx*w,sy*d,z) for z in (FLOOR,H-.05) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],RED,False),e,(x,y,0)),.008)
wall(T2,.018,IN,0,0); wall(T2,IN,.018,0,0)
c=IN/2+.005; hc=IN/2-.03
# roe: spheres, pushed apart until they rest
n=400; rad=.062; p=np.c_[rng.uniform(-hc+rad,hc-rad,(n,2)),rng.uniform(.22,H-.06,n)]
for it in range(140):
    p[:,2]-=.0022; dlt=p[:,None]-p[None]; dd=np.linalg.norm(dlt,axis=2)+np.eye(n)*9; o=np.clip(2*rad*.985-dd,0,None); p+=(dlt/dd[...,None]*o[...,None]*.38).sum(1); p[:,:2]=np.clip(p[:,:2],-hc+rad,hc-rad); p[:,2]=np.maximum(p[:,2],FLOOR+rad)
SV,SF=sphere(28,18); order=np.eye(3)
v=(SV[None]*rad*rng.uniform(.93,1.02,(n,1,1))+p[:,None]).reshape(-1,3); f=(SF[None]+np.arange(n)[:,None,None]*len(SV)).reshape(-1,3); put(mesh('roe',v,f,ROE),T2,(c,-c,0))
print('roe top',p[:,2].max())
off=rng.normal(size=(n,3)); off/=np.linalg.norm(off,axis=1,keepdims=True); cv,cf=sphere(12,8); v=(cv[None]*rad*.26+p[:,None]+off[:,None]*rad*.55).reshape(-1,3); f=(cf[None]+np.arange(n)[:,None,None]*len(cv)).reshape(-1,3); put(mesh('cores',v,f,CORE),T2,(c,-c,0))
# egg: rolled, so its face is a spiral
def eggface(m):
    n,l,b=nodes(m); tc=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],s.inputs[0])
    M=lambda op,a,bb=None: (lambda q:(q.__setattr__('operation',op),[l.new(x,q.inputs[i]) if hasattr(x,'links') else q.inputs[i].__setattr__('default_value',x) for i,x in enumerate((a,bb)) if x is not None],q.outputs[0])[-1])(n.new('ShaderNodeMath'))
    x=M('MULTIPLY',s.outputs['X'],1.0); z=M('MULTIPLY',s.outputs['Y'],1.45); p4=lambda q:M('POWER',M('ABSOLUTE',q),3.); r=M('POWER',M('ADD',p4(x),p4(z)),1/3.); a=M('ARCTAN2',z,x); t=noise(m,9,3); u=M('ADD',M('MULTIPLY',r,24.),M('ADD',M('DIVIDE',a,TAU),M('MULTIPLY',t.outputs[0],.35))); fr=M('FRACT',u)
    rr=ramp(m,fr,[(0,(.50,.17,.008)),(.12,(.90,.47,.025)),(.80,(.95,.57,.06)),(1,(.60,.24,.012))]); link(m,rr.outputs[0],'Base Color'); bump(m,fr,.12,.01)
eggface(EGG)
ep=np.array([(.200*math.copysign(abs(math.cos(a))**.5,math.cos(a)),.138*math.copysign(abs(math.sin(a))**.5,math.sin(a))) for a in np.linspace(0,TAU,56,endpoint=False)])
egg=polymesh('egg',*loft([at(ep*.96,-.09),at(ep,-.075),at(ep,.075),at(ep*.985,.086),at(ep*.955,.09)],True,True),EGG)
for i in range(2):
    for j in range(3): put(egg,T2,(-c+(i-.5)*.425,c+(j-1)*.292,H-.17+rng.uniform(-.01,.012)),(rng.uniform(-.09,.09),rng.uniform(-.09,.09),rng.uniform(-.05,.05)+(math.pi if (i+j)%2 else 0)))
put(polymesh('under',*loft([at(rrect(hc,.06),FLOOR),at(rrect(hc,.06),H-.27)],closeB=True),EGG),T2,(-c,c,0))
# beans
v,f=sphere(24,16); bv=np.c_[v[:,2]*.098,v[:,0]*.066,v[:,1]*.054]; bv[:,1]+=.022*(v[:,2]**2); n=210; p=np.c_[rng.uniform(-hc+.07,hc-.07,(n,2)),rng.uniform(.25,H-.05,n)]
for it in range(120):
    p[:,2]-=.002; dlt=p[:,None]-p[None]; dd=np.linalg.norm(dlt,axis=2)+np.eye(n)*9; o=np.clip(.132-dd,0,None); p+=(dlt/dd[...,None]*o[...,None]*.38).sum(1); p[:,:2]=np.clip(p[:,:2],-hc+.075,hc-.075); p[:,2]=np.maximum(p[:,2],FLOOR+.06)
print('bean top',p[:,2].max()); X=rng.normal(size=(n,3))*[1,1,.35]; v,f=scatter(bv,f,p,X,rng.normal(size=(n,3))*[.5,.5,.6]+[0,0,1.],rng.uniform(.9,1.08,n)); put(mesh('beans',v,f,BEAN),T2,(-c,-c,0))
# carrot blossoms and lotus root
def blossom(r,k=.0): return np.array([(q*math.cos(a),q*math.sin(a)) for a in np.linspace(0,TAU,100,endpoint=False) for q in [r*(.66+.34*abs(math.cos(2.5*a))**.62)]])
b=blossom(.165); car=polymesh('carrot',*loft([at(b*.95,-.04),at(b,-.03),at(b,.028),at(b*.965,.038),at(b*.6,.040),at(b*.22,.024)],True,True),CARROT)
def lotus():
    import bmesh
    bm=bmesh.new(); outer=[(.205*(1+.018*math.cos(9*a))*math.cos(a),.205*(1+.018*math.cos(9*a))*math.sin(a)) for a in np.linspace(0,TAU,90,endpoint=False)]; holes=[[(.120*math.cos(b)+.034*math.cos(a)*math.cos(b)*1.15-.027*math.sin(a)*math.sin(b),.120*math.sin(b)+.034*math.cos(a)*math.sin(b)*1.15+.027*math.sin(a)*math.cos(b)) for a in np.linspace(0,TAU,28,endpoint=False)] for b in np.linspace(0,TAU,9,endpoint=False)]+[[(.028*math.cos(a),.028*math.sin(a)) for a in np.linspace(0,TAU,24,endpoint=False)]]
    cu=bpy.data.curves.new('lotus','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.030; cu.bevel_depth=.006; cu.bevel_resolution=2
    for loop in [outer]+holes: s=cu.splines.new('POLY'); s.points.add(len(loop)-1); s.points.foreach_set('co',np.c_[loop,np.zeros(len(loop)),np.ones(len(loop))].ravel()); s.use_cyclic_u=True
    cu.materials.append(LOTUS); return cu
lo=lotus()
for (x,y,z,rx,ry,rz) in ((-.21,.20,.45,.25,.12,.2),(.20,.23,.44,-.15,.3,1.),(-.20,-.19,.44,.2,-.2,.6),(.22,-.20,.45,.3,.1,.1),(0,.02,.50,.12,.16,.9)): put(lo,T2,(c+x,c+y,z),(rx,ry,rz))
for (x,y,z,rx,ry,rz) in ((-.02,.27,.535,-.3,.15,.3),(-.25,.02,.545,.25,.25,1.),(.26,.03,.54,.1,-.3,.5),(.03,-.25,.55,.32,.05,.1)): put(car,T2,(c+x,c+y,z),(rx,ry,rz))
put(polymesh('under',*loft([at(rrect(hc,.06),FLOOR),at(rrect(hc,.06),.34)],closeB=True),BEAN),T2,(c,c,0))

# 3: rolls
def roll(k):
    r=np.random.default_rng(20+k); e=[]; a=np.linspace(0,TAU,72,endpoint=False); wob=1+.012*np.sin(2*a+k)+.008*np.sin(5*a+2*k); ring=lambda q,z: np.c_[np.cos(a)*q*wob,np.sin(a)*q*wob,np.full(72,z)+.004*np.sin(7*a+k)]
    e.append(polymesh('nori',*loft([ring(.206,-.24),ring(.212,-.23),ring(.213,.0),ring(.210,.012),ring(.203,.012),ring(.200,.0),ring(.199,-.2)]),NORI))
    P=[]
    for l in range(3):
        n=250; q=np.sqrt(r.uniform(.080**2,.183**2,n)); t=r.uniform(0,TAU,n); P.append(np.c_[q*np.cos(t),q*np.sin(t),-.004-.015*l+r.normal(0,.005,n)])
    P=np.concatenate(P); P=P[(np.hypot(P[:,0]+.032,P[:,1]-.024)>.082)&(np.hypot(P[:,0]-.064,P[:,1]-.034)>.048)&~((abs(P[:,0]-.012)<.080)&(abs(P[:,1]+.058)<.040))]; e.append(rice('rice',r,P,np.tile([0,0,1.],(len(P),1)),.34,.80)); e.append(polymesh('rice in',*loft([ring(.198,-.24),ring(.198,-.035)],closeB=True),RICEIN))
    def prism(name,cx,cy,w,d,rot,m,z=.012,n=.30):
        b=np.array([(w*math.copysign(abs(math.cos(t))**n,math.cos(t)),d*math.copysign(abs(math.sin(t))**n,math.sin(t))) for t in np.linspace(0,TAU,40,endpoint=False)])*(1+r.normal(0,.012,(40,1))); C,s_=math.cos(rot),math.sin(rot); b=b@np.array([[C,s_],[-s_,C]])+[cx,cy]; k_=lambda f:(b-[cx,cy])*f+[cx,cy]
        e.append(polymesh(name,*loft([at(b,-.2),at(b,z-.007),at(k_(.97),z-.001),at(k_(.92),z)],closeB=True),m))
    prism('fish',-.032,.024,.068,.055,.35,FISH2,.016); prism('cuke',.064,.034,.028,.046,.2,CUKE,.012); prism('egg',.012,-.058,.072,.030,.12,EGG,.010)
    n=9; q=r.uniform(.09,.18,n); t=r.uniform(0,TAU,n); P=np.c_[q*np.cos(t),q*np.sin(t),np.full(n,.013)]; X=r.normal(size=(n,3))*[1,1,.12]; v,f=scatter(SV*np.array([.0125,.0078,.0045]),SF,P,X,np.tile([0,0,1.],(n,1)),r.uniform(.85,1.1,n)); e.append(mesh('sesame',v,f,SESAME)); return e
rolls=[roll(k) for k in range(4)]; ROLLS=[]
for i in range(4):
    for j in range(4):
        e=empty('roll'); e.parent=T3; e.location=((i-1.5)*.452,(j-1.5)*.452,H-.10+rng.uniform(-.012,.012)); e.rotation_euler=(rng.uniform(-.05,.05),rng.uniform(-.05,.05),rng.uniform(0,TAU) if (i,j)!=(2,1) else .2); ROLLS.append(e)
        for m in rolls[(i+2*j)%4]: put(m,e)

# 4: ten pieces, one missing
def nigiri(k):
    r=np.random.default_rng(40+k); n=620; u=r.normal(size=(n,3)); u/=np.linalg.norm(u,axis=1,keepdims=True); u=u[u[:,2]>-.55]; p=np.sign(u)*np.abs(u)**.72*[.128,.355,.105]; nr=u/[.128,.355,.105]; nr/=np.linalg.norm(nr,axis=1,keepdims=True); e=[rice('n rice',r,p*r.uniform(.93,1.,(len(p),1)),nr,.25)]
    v,f=sphere(32,20); e.append(mesh('n in',np.sign(v)*np.abs(v)**.72*[.118,.345,.095],f,RICEIN))
    nu,nv=22,60; V=[]
    for s in (1,-1):
        for j in range(nv+1):
            for i in range(nu+1):
                a=i/nu*2-1; b=j/nv*2-1; x=a*(.146+.010*math.sin(3.2*b+k*2))*(1-.20*abs(b)**7); y=b*.405*(1-.07*a*a)+.012*a; z=.126-.040*abs(a)**2.6-.105*abs(b)**4+.010*math.sin(2.3*b+1.9*k)+.006*math.sin(6*b+k); th=.026*(1-abs(a)**8)*(1-abs(b)**14); V.append((x,y,z+s*th))
    N=(nu+1)*(nv+1); F=[]
    for j in range(nv):
        for i in range(nu): q=j*(nu+1)+i; F+=[(q,q+1,q+nu+2,q+nu+1),(N+q+1,N+q,N+q+nu+1,N+q+nu+2)]
    edge=[i for i in range(nu+1)]+[j*(nu+1)+nu for j in range(1,nv+1)]+[nv*(nu+1)+i for i in range(nu-1,-1,-1)]+[j*(nu+1) for j in range(nv-1,0,-1)]
    for a,b in zip(edge,edge[1:]+edge[:1]): F.append((b,a,N+a,N+b))
    e.append(polymesh('fish',V,F,FISH)); return e
nig=[nigiri(k) for k in range(4)]; GAP=(3,0); PIECE=None
for i in range(5):
    for j in range(2):
        e=empty('nigiri'); e.parent=T4; e.location=((i-2)*.364,(j-.5)*.925,.30); e.rotation_euler=(0,0,rng.uniform(-.03,.03))
        if (i,j)==GAP: PIECE=e
        for m in nig[(i*2+j)%4]: put(m,e)
x=np.linspace(-IN+.03,IN-.03,400); zig=H-.10+.055*np.abs(((x*9)%1)*2-1); V=[(a,.0+.006*math.sin(a*9),z) for a,t in zip(x,zig) for z in (FLOOR,t)]; put(polymesh('baran',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(399)],BARAN,False),T4)

# chopsticks, holding the piece
STICKS=empty('sticks')
def stick():
    s=[]
    for t in np.linspace(0,1,14): r=.017+.026*t; s.append(np.array([(r*math.cos(a),r*math.sin(a),t*3.4) for a in np.linspace(0,TAU,20,endpoint=False)]))
    return polymesh('stick',*loft(s,True,True),BLACK), polymesh('tip',*loft([np.array([(q*math.cos(a),q*math.sin(a),z) for a in np.linspace(0,TAU,20,endpoint=False)]) for z,q in ((2.5,.0375),(2.5,.039),(2.6,.0400),(2.6,.0385))]),GOLD)
st=stick()
for s in (-1,1):
    e=empty('stick'); e.parent=STICKS; e.location=(s*.166,.0,.05); d=Vector((.62+s*.05,.42,.80)).normalized(); e.rotation_mode='QUATERNION'; e.rotation_quaternion=d.to_track_quat('Z','Y')
    for m in st: put(m,e)

# ---------------------------------------------------------------- studio
import sys

# a lunch counter: hand-glazed tiles, walnut planks, a lamp, and what fell off the plate
r5=np.random.default_rng(31)
TILE=mat('tile',(.62,.020,.008),.16,Coat_Weight=1.,Coat_Roughness=.05,Specular_IOR_Level=.35); GROUT=mat('grout',(.13,.008,.005),.9)
def tiles():
    p=.82; g=.026; n=12; u=np.linspace(-1,1,n+1); X,Y=np.meshgrid(u,u); h=((1-np.abs(X)**7)*(1-np.abs(Y)**7)); edge=np.clip(h,0,1)**.42; V=[];F=[]; q=np.arange(n*(n+1)).reshape(n,n+1)[:,:-1].ravel(); quad=np.stack([q,q+1,q+n+2,q+n+1],1); k=0
    for a in range(-17,18):
        for b in range(0,17):
            w=(p-g)/2*r5.uniform(.975,1.,2); tx,tz=r5.normal(0,.020,2); bow=r5.uniform(.010,.030); w1,w2,f1,f2=r5.uniform(0,6.28,4)
            x=a*p+X*w[0]+r5.normal(0,.006); z=.30+b*p+Y*w[1]+r5.normal(0,.006); d=.085*edge+bow*(1-X**2)*(1-Y**2)+.006*np.sin(2.1*X+w1)*np.sin(2.4*Y+w2)+.0035*np.sin(4.7*X+f1+Y*2)+tx*X*w[0]+tz*Y*w[1]+r5.normal(0,.008)
            V.append(np.stack([x,WALL-d,z],-1).reshape(-1,3)); F.append(quad+k); k+=(n+1)**2
    return mesh('tiles',np.concatenate(V),np.concatenate(F),TILE)
WALL=4.6; put(tiles()); put(polymesh('grout',[(-20,WALL-.045,-1),(20,WALL-.045,-1),(20,WALL-.045,16),(-20,WALL-.045,16)],[(0,1,2,3)],GROUT,False))
WOOD=mat('walnut',(.10,.04,.02),.42,Coat_Weight=.35,Coat_Roughness=.22)
def walnut(m):
    n,l,b=nodes(m); tc=n.new('ShaderNodeTexCoord'); ge=n.new('ShaderNodeNewGeometry'); ad=n.new('ShaderNodeVectorMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=(37,91,13); l.new(ge.outputs['Random Per Island'],ad.inputs[0]); l.new(tc.outputs['Object'],ad.inputs[2])
    def nz(sc,st,det,dis=0):
        mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=st; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=det; t.inputs['Distortion'].default_value=dis; l.new(ad.outputs[0],mp.inputs[0]); l.new(mp.outputs[0],t.inputs['Vector']); return t.outputs[0]
    M=lambda op,a,c,d=None:(lambda q:(setattr(q,'operation',op),[l.new(x,q.inputs[i]) if hasattr(x,'links') else setattr(q.inputs[i],'default_value',x) for i,x in enumerate((a,c,d)) if x is not None],q.outputs[0])[-1])(n.new('ShaderNodeMath'))
    big=nz(1.5,(1,.11,1),4,1.4); fine=nz(11,(1,.045,1),5,.4); pore=nz(46,(1,.05,1),2); patch=nz(.55,(1,1,1),3); scr=nz(5,(.6,.05,1),1,3)
    f=M('ADD',M('MULTIPLY',big,.62),M('MULTIPLY',fine,.38)); r=ramp(m,f,[(.30,(.022,.0075,.004)),(.44,(.075,.026,.013)),(.55,(.145,.056,.028)),(.70,(.235,.105,.055))])
    hs=n.new('ShaderNodeHueSaturation'); mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.68; mr.inputs['To Max'].default_value=1.28; l.new(ge.outputs['Random Per Island'],mr.inputs[0]); l.new(mr.outputs[0],hs.inputs['Value']); l.new(r.outputs[0],hs.inputs['Color'])
    pr_=ramp(m,pore,[(.56,(1,1,1)),(.68,(.35,.3,.28))]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1.; l.new(hs.outputs[0],mx.inputs[6]); l.new(pr_.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],b.inputs['Base Color'])
    ro=M('ADD',M('MULTIPLY',patch,.42),M('MULTIPLY_ADD',fine,.22,.08)); l.new(ro,b.inputs['Roughness']); l.new(M('MULTIPLY',ro,.62),b.inputs['Coat Roughness'])
    bump(m,M('ADD',M('MULTIPLY',fine,.7),M('ADD',M('MULTIPLY',pore,-.5),M('MULTIPLY',scr,.25))),.34,.012); l.new(b.inputs['Normal'].links[0].from_socket,b.inputs['Coat Normal'])

def floor_tiles():
    p=1.36; g=.030; n=14; u=np.linspace(-1,1,n+1); X,Y=np.meshgrid(u,u); edge=np.clip((1-np.abs(X)**9)*(1-np.abs(Y)**9),0,1)**.42; V=[];F=[]; q=np.arange(n*(n+1)).reshape(n,n+1)[:,:-1].ravel(); quad=np.stack([q,q+1,q+n+2,q+n+1],1); k=0
    for a in range(-12,13):
        for b in range(-15,4):
            w=(p-g)/2*r5.uniform(.985,1.,2); tx,ty=r5.normal(0,.0035,2); w1,w2,f1=r5.uniform(0,6.28,3); x=a*p+X*w[0]; y=b*p+.02+Y*w[1]; z=-.07+.07*edge-.004+.006*(1-X**2)*(1-Y**2)*r5.uniform(.3,1)+.0025*np.sin(2.3*X+w1)*np.sin(2.6*Y+w2)+.0012*np.sin(5*X+f1+2*Y)+tx*X+ty*Y
            z=np.minimum(z,.0005) if max(abs(a*p),abs(b*p))<2.7 else z
            V.append(np.stack([x,y,z],-1).reshape(-1,3)); F.append(quad+k); k+=(n+1)**2
    return mesh('floor tiles',np.concatenate(V),np.concatenate(F),TILE)
put(floor_tiles()); put(polymesh('floor grout',[(-20,-24,-.05),(20,-24,-.05),(20,WALL,-.05),(-20,WALL,-.05)],[(0,1,2,3)],GROUT,False))
# the lamp
SHADE=mat('enamel',(.020,.010,.009),.20,Coat_Weight=1.,Coat_Roughness=.05); INNER=mat('enamel in',(.86,.78,.66),.4,Coat_Weight=.4); BRASS=mat('brass',(.80,.52,.20),.28,Metallic=1.)
lat=lambda pts,m,c,n_=72: put(polymesh('turned',*loft([np.array([(r_*math.cos(a),r_*math.sin(a),z_) for a in np.linspace(0,TAU,n_,endpoint=False)]) for r_,z_ in pts]),m),None,c)
_had=set(bpy.data.objects)
LAMP=(-2.35,2.35,5.02); lat([(1.28,0),(1.29,.02),(1.24,.08),(1.02,.34),(.62,.60),(.30,.70),(.20,.76),(.18,1.0),(.10,1.06),(.001,1.07)],SHADE,LAMP); lat([(1.28,0),(1.25,.015),(1.0,.30),(.60,.555),(.22,.62),(.001,.62)],INNER,LAMP); lat([(.20,.98),(.21,1.0),(.21,1.05),(.20,1.07)],BRASS,LAMP); lat([(.022,1.05),(.022,9)],SHADE,LAMP,16)
BULB=mat('bulb',(1,.9,.7),.3,Emission_Color=(1,.72,.40,1),Emission_Strength=26.); v,f=sphere(32,20); put(mesh('bulb',v*[.17,.17,.21],f,BULB),None,(LAMP[0],LAMP[1],LAMP[2]+.24))
for _q in set(bpy.data.objects)-_had: _q.visible_camera=False   # it lights and reflects, but never pokes into the frame
# a cup, a dish of soy, a rest, and crumbs
CLAY=mat('stoneware',(.60,.52,.40),.42,Coat_Weight=.7,Coat_Roughness=.16); t=noise(CLAY,9,5); r=ramp(CLAY,t.outputs[0],[(.36,(.36,.27,.18)),(.5,(.62,.54,.42)),(.8,(.72,.65,.53))]); link(CLAY,r.outputs[0],'Base Color'); bump(CLAY,t.outputs[0],.25,.02)
SOY=mat('soy',(.018,.004,.001),.05,Coat_Weight=1.); TEA=mat('tea',(.16,.15,.03),.05,Coat_Weight=1.)
def cup(c,s,liq,prof): lat([(r_*s,z_*s) for r_,z_ in prof],CLAY,c); lz=.78 if liq is TEA else .40; rr=.33 if liq is TEA else .52; lat([(rr*s,lz*s*.72),(.001,lz*s*.72)],liq,c)
n=22; P=np.c_[r5.uniform(-4.2,4.2,n),r5.uniform(-4.2,2.6,n)]; P=P[np.maximum(abs(P[:,0]),abs(P[:,1]))>1.16]; n=len(P); a=r5.uniform(0,TAU,n); put(rice('spilt rice',r5,np.c_[P,np.full(n,.014)],np.tile([0,0,1.],(n,1)),.03,1.25))
n=46; P=np.c_[r5.normal(-.2,2.5,n),r5.normal(-.9,1.7,n)]; P=P[(np.maximum(abs(P[:,0]),abs(P[:,1]))>1.10)&(P[:,1]<4)]; n=len(P); sz=r5.lognormal(0,.45,n)*.026; CV,CF=sphere(10,7); CRUMB=mat('crumb',(.34,.13,.035),.6,**sss(.1,(1,.5,.2),.02)); bump(CRUMB,noise(CRUMB,60,4).outputs[0],.8,.01)
V=CV[None]*r5.uniform(.6,1.25,(n,len(CV),1))*sz[:,None,None]*r5.uniform(.7,1.2,(n,1,3))+np.c_[P,sz*.6][:,None]; put(mesh('crumbs',V.reshape(-1,3),(CF[None]+np.arange(n)[:,None,None]*len(CV)).reshape(-1,3),CRUMB))
n=34; P=np.c_[r5.normal(.4,1.9,n),r5.normal(-1.2,1.3,n)]; P=P[np.maximum(abs(P[:,0]),abs(P[:,1]))>1.08]; n=len(P); v,f=scatter(SV*np.array([.026,.017,.010]),SF,np.c_[P,np.full(n,.010)],r5.normal(size=(n,3))*[1,1,0],np.tile([0,0,1.],(n,1)),r5.uniform(.85,1.15,n)); put(mesh('spilt sesame',v,f,SESAME))
def area(name,loc,to,size,power,color=(1,1,1),sy=None):
    l=bpy.data.lights.new(name,'AREA'); l.energy=power; l.color=color; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new(name,l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
KEY=area('key',(-4.4,-2.2,6.6),(.1,.2,.9),1.8,760,(1,.92,.83)); RIM=area('rim',(4.6,3.3,4.2),(0,0,1.1),.8,170,(1,.93,.84),2.6); FILL=area('fill',(3.5,-8,4.5),(0,0,1),4,46,(.95,.96,1))
BANK=[area('bank',(x_,-6.5,z_),(x_*.8,WALL,3.),.26,9,(1,.84,.62)) for x_ in (-8.2,-6.9,-1.4,-.1,5.2,6.5) for z_ in (3.6,5.0)]
_p=bpy.data.lights.new('pend','SPOT'); _p.energy=330; _p.color=(1,.70,.40); _p.shadow_soft_size=.16; _p.spot_size=2.2; _p.spot_blend=.6; _o=bpy.data.objects.new('pend',_p); S.collection.objects.link(_o); _o.location=(LAMP[0],LAMP[1],LAMP[2]-.02)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; _n,_l=w.node_tree.nodes,w.node_tree.links; _b=_n['Background']; _e=_n.new('ShaderNodeTexEnvironment'); _e.image=bpy.data.images.load(HDRI)
_m=_n.new('ShaderNodeMapping'); _m.inputs['Rotation'].default_value=(0,0,math.radians(HTURN)); _t=_n.new('ShaderNodeTexCoord'); _l.new(_t.outputs['Generated'],_m.inputs[0]); _l.new(_m.outputs[0],_e.inputs[0]); _l.new(_e.outputs[0],_b.inputs[0]); _b.inputs[1].default_value=HPOWER
w.cycles.sampling_method='AUTOMATIC'; w.mist_settings.start=2.; w.mist_settings.depth=22.; w.mist_settings.falloff='LINEAR'
CAM=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); S.collection.objects.link(CAM); S.camera=CAM; CAM.data.dof.use_dof=True; CAM.data.clip_start=.01

# ---------------------------------------------------------------- surfaces
def life(m, fine, rough, micro, dist, wear=2.2, vary=0., stretch=(1,1,1)):
    n,l,b=nodes(m); f=noise(m,fine,3,'Object',stretch); g=noise(m,wear,2)      # f: the grain of the stuff itself, g: where it is smoother, touched or damp
    mx=n.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; l.new(f.outputs[0],mx.inputs[0]); mx.inputs[1].default_value=.45; l.new(g.outputs[0],mx.inputs[2])
    mr=n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.50; mr.inputs['From Max'].default_value=.95; mr.inputs['To Min'].default_value,mr.inputs['To Max'].default_value=rough; l.new(mx.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],b.inputs['Roughness'])
    if b.inputs['Coat Weight'].default_value>0:
        c=n.new('ShaderNodeMath'); c.operation='MULTIPLY'; c.inputs[1].default_value=b.inputs['Coat Roughness'].default_value/max(1e-3,sum(rough)/2); l.new(mr.outputs[0],c.inputs[0]); l.new(c.outputs[0],b.inputs['Coat Roughness'])
    old=b.inputs['Normal'].links[0].from_socket if b.inputs['Normal'].links else None
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=micro; bp.inputs['Distance'].default_value=dist; l.new(f.outputs[0],bp.inputs['Height'])
    if old: l.new(old,bp.inputs['Normal'])
    l.new(bp.outputs[0],b.inputs['Normal']); l.new(bp.outputs[0],b.inputs['Coat Normal'])
    if vary:
        ge=n.new('ShaderNodeNewGeometry'); h=n.new('ShaderNodeHueSaturation'); v=n.new('ShaderNodeMapRange'); v.inputs['To Min'].default_value=1-vary; v.inputs['To Max'].default_value=1+vary*.55; l.new(ge.outputs['Random Per Island'],v.inputs[0]); l.new(v.outputs[0],h.inputs['Value'])
        hu=n.new('ShaderNodeMapRange'); hu.inputs['To Min'].default_value=.5-.05*vary; hu.inputs['To Max'].default_value=.5+.05*vary; w_=n.new('ShaderNodeMath'); w_.operation='FRACT'; w2=n.new('ShaderNodeMath'); w2.operation='MULTIPLY'; w2.inputs[1].default_value=7.31; l.new(ge.outputs['Random Per Island'],w2.inputs[0]); l.new(w2.outputs[0],w_.inputs[0]); l.new(w_.outputs[0],hu.inputs[0]); l.new(hu.outputs[0],h.inputs['Hue'])
        i=b.inputs['Base Color']; 
        if i.links: l.new(i.links[0].from_socket,h.inputs['Color'])
        else: h.inputs['Color'].default_value=i.default_value
        l.new(h.outputs[0],i)
#    material  grain  roughness      normal   depth  wear  variation
life(BLACK,   240, (.09,.21), .035,.0010, 3.0)
life(RED,     240, (.34,.52), .040,.0010, 3.0)
life(GOLD,    300, (.20,.42), .18, .0010, 9.0)
life(RICE,     70, (.22,.44), .30, .0016, 6.0, .06)
life(PLUM,     60, (.16,.42), .35, .0030, 8.0)
life(ROE,      30, (.02,.07), .03, .0010, 5.0, .16)
life(BEAN,     55, (.20,.42), .32, .0022, 9.0, .22)
life(EGG,      48, (.30,.56), .50, .0030, 5.0)
life(CARROT,   55, (.24,.46), .35, .0022, 7.0, stretch=(1,1,.3))
life(LOTUS,    60, (.26,.50), .35, .0022, 7.0)
life(NORI,     90, (.30,.62), .55, .0030, 6.0)
life(CUKE,     50, (.14,.36), .35, .0020, 8.0)
life(FISH,     46, (.14,.36), .30, .0022, 6.0, stretch=(1,.35,1))
life(FISH2,    80, (.16,.38), .30, .0014, 9.0, stretch=(1,.35,1))
life(BARAN,    40, (.26,.46), .30, .0030, 4.0, stretch=(6,6,.3))
life(SESAME,  120, (.28,.50), .40, .0010, 9.0)
life(TILE,     34, (.10,.30), .16, .0030, 1.3, .09)
life(CLAY,     60, (.30,.52), .35, .0030, 3.0)
life(SHADE,   120, (.12,.30), .06, .0010, 3.0)

# ---------------------------------------------------------------- the film
END=260
def pchip(keys):
    x=np.array([k[0] for k in keys],float); y=np.array([k[1:] for k in keys],float); h=np.diff(x); d=np.diff(y,axis=0)/h[:,None]; m=np.zeros_like(y)
    for i in range(1,len(x)-1):
        w1=2*h[i]+h[i-1]; w2=h[i]+2*h[i-1]; a,b=d[i-1],d[i]; ok=a*b>0; m[i]=np.where(ok,(w1+w2)/np.where(ok,w1/np.where(ok,a,1)+w2/np.where(ok,b,1),1),0)
    def at_(t):
        t=min(max(t,x[0]),x[-1]); i=min(np.searchsorted(x,t,'right')-1,len(h)-1); i=max(i,0); s=(t-x[i])/h[i]; return ((1+2*s)*(1-s)**2)*y[i]+s*(1-s)**2*h[i]*m[i]+s*s*(3-2*s)*y[i+1]+s*s*(s-1)*h[i]*m[i+1]
    return at_
ease=lambda a,b,t: (lambda u:u*u*u*(u*(6*u-15)+10))(min(1,max(0,(t-a)/(b-a))))
# frame, target xyz, distance, azimuth, elevation (degrees), f-stop
C=[(0,0,0,1.27,11.6,-30,19,3.2),(22,0,0,1.30,10.6,-22,23,3.2),(50,0,0,2.40,7.3,-8,52,2.6),(70,0,0,2.42,6.0,2,57,2.2),(94,0,0,1.80,7.8,3,60,2.6),(110,0,0,1.80,7.5,8,62,2.6),
   (126,.46,-.42,1.75,2.5,24,46,1.6),(136,.46,-.42,1.75,2.2,30,43,1.6),(156,0,0,1.18,6.4,12,58,2.6),(164,.10,-.06,1.18,5.2,8,60,2.4),(180,.226,-.226,1.14,1.75,2,66,1.7),(192,.226,-.226,1.13,1.00,-4,74,1.8),(212,0,0,.52,7.6,-8,54,2.6),(224,.03,-.05,.52,7.1,-3,56,2.6),(236,.05,-.08,.52,6.9,0,55,2.6),(256,0,0,.3,15.2,0,76,5.),(260,0,0,.3,14.9,0,77,5.)]
cam=pchip([(k[0],*k[1:4],math.log(k[4]),*k[5:]) for k in C])
SPOT={1:(-1.09,1.09),2:(1.09,1.09),3:(-1.09,-1.09),4:(1.09,-1.09)}
def away(e,f,a,b,side,z0):      # up and out of the picture
    u=ease(a,b,f); e.location=(side*6.5*u**1.7,1.6*u,z0+5.2*u); e.rotation_euler=(-.45*u,side*.7*u,side*.5*u); e.scale=(1,1,1)
def back(e,f,a,b,i):
    u=ease(a,b,f); x,y=SPOT[i]; e.location=(x*(1+.5*(1-u)),y*(1+.5*(1-u)),9*(1-u)); e.rotation_euler=(.3*(1-u),-.3*(1-u),.5*(1-u))
def pose(f, wide=True):
    away(LID,f,16,56,1,4*H+.002)
    for e,i,a,b,s in ((T1,1,70,101,-1),(T2,2,134,164,1),(T3,3,191,219,-1)):
        if f<236: away(e,f,a,b,s,(4-i)*H)
        else: back(e,f,236+(i-1)*2,250+(i-1)*2,i)
    u=ease(236,250,f); T4.location=(SPOT[4][0]*u,SPOT[4][1]*u,0)
    # the missing piece
    g=ease(222,233,f); home=Vector(((GAP[0]-2)*.364,(GAP[1]-.5)*.925,.30)); out=Vector((2.9,1.6,3.0)); PIECE.location=home+out*(1-g)+Vector((0,0,.55))*math.sin(math.pi*g)*(1-g); hidden=f<222
    for o in [PIECE]+list(PIECE.children_recursive)+list(STICKS.children_recursive): o.hide_render=hidden
    r=ease(233,238,f); STICKS.location=T4.location+PIECE.location+out*1.5*r; 
    for k,s in zip(STICKS.children,(-1,1)): k.location=(s*(.166+.09*min(1,r*4)),0,.05)
    if f>=239:
        for o in STICKS.children_recursive: o.hide_render=True
    *t,ld,az,el,fs=cam(f); D=math.exp(ld); az,el=math.radians(az),math.radians(el); t=Vector(t); p=t+D*Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); CAM.location=p; q=(t-p).to_track_quat('-Z','Y'); CAM.rotation_euler=q.to_euler()
    c=CAM.data; c.dof.focus_distance=D-(.10 if D<3 else .3); c.dof.aperture_fstop=.06/(D*(.011 if f>246 else .024 if D>9 else .019 if D>3 else .021)); c.sensor_width=36; close=ease(3.2,1.6,D) if False else min(1,max(0,(4.5-D)/3))
    if wide: c.sensor_fit='HORIZONTAL'; c.lens=60; c.shift_x=-.20+.01*close; c.shift_y=0
    else: c.sensor_fit='HORIZONTAL'; c.lens=60+26*min(1,max(0,(D-2.2)/3)); c.shift_x=0; c.shift_y=-.37
    # a lens this long at this scale: the units are 10 cm, so the aperture is scaled with them
    return D
def setup(w,h,spp,exposure=0.):
    r=S.render; r.engine='CYCLES'; r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100; c=S.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.seed=3; c.denoising_quality='BALANCED'; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=4; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False; r.use_persistent_data=True; c.use_light_tree=True
    S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=exposure; r.image_settings.file_format='PNG'; r.image_settings.compression=15

def film(n,wide,shutter=.11):      # every moving thing gets keys, so that the shutter sees real speed
    mov=[LID,T1,T2,T3,T4,PIECE,STICKS,*STICKS.children,CAM]; CAM.rotation_mode='QUATERNION'; prev=None; hid=[PIECE,*PIECE.children_recursive,*STICKS.children_recursive]
    for k in range(-1,n+1):
        CAM.rotation_mode='XYZ'; D=pose(min(260,max(0,260*k/(n-1))),wide); q=CAM.rotation_euler.to_quaternion(); CAM.rotation_mode='QUATERNION'
        if prev: q.make_compatible(prev)
        prev=q.copy(); CAM.rotation_quaternion=q; F=k+10
        for o in mov: o.keyframe_insert('location',frame=F); o.keyframe_insert('rotation_quaternion' if o.rotation_mode=='QUATERNION' else 'rotation_euler',frame=F)
        for o in hid: o.keyframe_insert('hide_render',frame=F)
        c=CAM.data; c.keyframe_insert('lens',frame=F); c.keyframe_insert('shift_x',frame=F); c.dof.keyframe_insert('focus_distance',frame=F); c.dof.keyframe_insert('aperture_fstop',frame=F)
    r=S.render; r.use_motion_blur=True; r.motion_blur_shutter=shutter; r.motion_blur_position='CENTER'
    i=r.image_settings; i.media_type='MULTI_LAYER_IMAGE'; i.file_format='OPEN_EXR_MULTILAYER'; i.color_depth='16'; i.exr_codec='ZIP'; bpy.context.view_layer.use_pass_mist=True
