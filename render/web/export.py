# Blender's own box, out of Blender: small, quantised, with the soft shade in the corners worked out once.
import sys,os,json,re
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','render','scene_final.py')).read(); src=src[:src.index('# ---------------------------------------------------------------- studio')]
src=src.replace("def scatter(shape,faces,pos,X,N,size):","STASH={}; LASTS=[]\ndef scatter(shape,faces,pos,X,N,size):")
src=src.replace("    v=np.einsum('nij,vj->nvi',M,shape)*size[:,None,None]+pos[:,None,:]; k=len(shape)","    LASTS.append((shape,pos.copy(),M.copy(),np.broadcast_to(size,(len(pos),)).copy())); v=np.einsum('nij,vj->nvi',M,shape)*size[:,None,None]+pos[:,None,:]; k=len(shape)")
src=src.replace("def mesh(name, v, f, m, smooth=True):\n    me=bpy.data.meshes.new(name);","def mesh(name, v, f, m, smooth=True):\n    me=bpy.data.meshes.new(name)\n    if LASTS: STASH[me.name]=LASTS.pop()\n   ")
exec(src)
from mathutils.bvhtree import BVHTree
def ident(n): return np.tile(np.eye(3),(n,1,1))
# roe and its cores are made without scatter
STASH['roe']=('sphere',None,None,None); 
dg=bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
rv=np.empty(400*len(SV)*3,np.float32); bpy.data.meshes['roe'].vertices.foreach_get('co',rv); rv=rv.reshape(400,-1,3); cen=rv.mean(1); rr=np.linalg.norm(rv-cen[:,None],axis=2).mean(1)
STASH['roe']=(SV,cen,ident(400),rr); cvv=np.empty(400*len(sphere(12,8)[0])*3,np.float32); bpy.data.meshes['cores'].vertices.foreach_get('co',cvv); cvv=cvv.reshape(400,-1,3); STASH['cores']=(sphere(12,8)[0],cvv.mean(1),ident(400),np.full(400,rad*.26))
SHAPES={'rice':'grain','n rice':'grain','rice bed':'grain','roe':'ball','cores':'ball','beans':'bean','sesame':'seed'}
key=lambda n: SHAPES[re.sub(r'\.\d+$','',n)]
GROUPS={'lid':LID,'t1':T1,'t2':T2,'t3':T3,'t4':T4}
def group_of(o):
    while o:
        for g,e in GROUPS.items():
            if o==e: return g
        if o==PIECE: pass
        if o==STICKS: return 'sticks'
        o=o.parent
out=bytearray(); H_={'meshes':[],'grains':[]}
def add(a):
    while len(out)%4: out.append(0)
    p=len(out); out.extend(a.tobytes()); return p
rngA=np.random.default_rng(1)
def dirs(n):
    i=np.arange(n)+.5; ph=np.arccos(1-i/n); th=np.pi*(1+5**.5)*i; return np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)]
D=dirs(40); D[:,2]=np.maximum(D[:,2],.05)
def ao(bvh,P,N,reach,eps):
    o=np.empty(len(P))
    for k,(p,n) in enumerate(zip(P,N)):
        t=np.cross(n,[0,0,1.] if abs(n[2])<.9 else [1.,0,0]); t/=np.linalg.norm(t)+1e-9; b=np.cross(n,t); a=rngA.uniform(0,6.283); c,s=np.cos(a),np.sin(a); W_=(D[:,:1]*c-D[:,1:2]*s)*t+(D[:,:1]*s+D[:,1:2]*c)*b+D[:,2:]*n; q=p+n*eps; w=0; tot=0
        for d,z in zip(W_,D[:,2]):
            h=bvh.ray_cast(q,d,reach); tot+=z
            if h[0] is None: w+=z
            else: w+=z*.55*(h[3]/reach)**.8
        o[k]=w/tot
    return o
bpy.context.view_layer.update(); allobj=[o for o in bpy.data.objects if o.data]; by={}
for o in allobj:
    g=group_of(o)
    if g: by.setdefault(g,[]).append(o)
inv={g:np.array(e.matrix_world.inverted()) for g,e in {**GROUPS,'sticks':STICKS}.items()}
geo={}
def tri(o):
    k=o.data.name+str(bool(o.modifiers))
    if k not in geo:
        ev=o.evaluated_get(dg); me=ev.to_mesh(); me.calc_loop_triangles(); n=len(me.loop_triangles); L=np.empty(n*3,np.int32); me.loop_triangles.foreach_get('loops',L); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); cn=np.empty(len(me.loops)*3,np.float32); me.corner_normals.foreach_get('vector',cn); cn=cn.reshape(-1,3)
        rec=np.c_[vi[L],np.round(cn[L]*40).astype(int)]; u,ix,iv=np.unique(rec,axis=0,return_index=True,return_inverse=True); geo[k]=(co[vi[L]][ix],cn[L][ix],iv.reshape(-1,3).astype(np.uint32),me.materials[0].name if me.materials else o.data.materials[0].name)
    return geo[k]
tf=lambda M,P: P@M[:3,:3].T+M[:3,3]
for g,obs in by.items():
    big=[];idx=[];off=0
    for o in obs:
        if o.data.name.startswith(('waves','line')): continue
        v,n,f,m=tri(o); M=inv[g]@np.array(o.matrix_world); big.append(tf(M,v)); idx.append(f+off); off+=len(v)
    BV=BVHTree.FromPolygons(np.concatenate(big).tolist(),np.concatenate(idx).tolist()); seen={}; gr={}
    for o in obs:
        M=inv[g]@np.array(o.matrix_world); piece=PIECE in [o.parent,o.parent and o.parent.parent]; gg='piece' if piece else g
        if piece: M=np.array(PIECE.matrix_world.inverted())@np.array(o.matrix_world)
        if o.data.name in STASH:
            sh,p,R_,s=STASH[o.data.name]; kk=(gg,key(o.data.name),o.data.materials[0].name); gr.setdefault(kk,[]).append((tf(M,p),M[:3,:3]@R_,s,tf(inv[g]@np.array(o.matrix_world),p))); continue
        seen.setdefault((gg,o.data.name),[]).append((o,M))
    for (gg,name),L in seen.items():
        o,_=L[0]; v,n,f,m=tri(o)
        if not len(v): print('EMPTY',gg,name,o.type,len(getattr(o.data,'vertices',[]))); continue
        fl=name.startswith(('waves','line')); Mw=inv[g]@np.array(o.matrix_world); nw=n@Mw[:3,:3].T
        A=np.ones(len(v)) if fl else ao(BV,tf(Mw,v),nw,.55,.006)
        lo=v.min(0);hi=v.max(0);sp=np.maximum(hi-lo,1e-5); q=np.round((v-lo)/sp*65535).astype(np.uint16); q=np.c_[q,np.round(A*65535).astype(np.uint16)]; nn=np.c_[np.round(n*127),np.zeros(len(n))].astype(np.int8)
        H_['meshes'].append(dict(g=gg,m=m,n=len(v),t=int(f.size),lo=lo.tolist(),sp=sp.tolist(),v=add(q),nn=add(nn),i=add(f.astype(np.uint16 if len(v)<65536 else np.uint32)),w=2 if len(v)<65536 else 4,at=[np.round((M).T.ravel(),5).tolist() for _,M in L]))
    for (gg,shp,m),L in gr.items():
        P=np.concatenate([x[0] for x in L]);R_=np.concatenate([x[1] for x in L]);s=np.concatenate([x[2] for x in L]);Pw=np.concatenate([x[3] for x in L])
        up=np.tile([0,0,1.],(len(P),1)); r_={'grain':.016,'ball':.063,'bean':.06,'seed':.008}[shp]; A=np.ones(len(P)) if m=='roe core' else ao(BV,Pw,up,.4,r_*1.02)
        if shp=='grain': keep=A>.10; print(gg,shp,len(P),'->',keep.sum()); P,R_,s,A=P[keep],R_[keep],s[keep],A[keep]
        from mathutils import Matrix as MX
        Q=np.array([MX(x.tolist()).to_quaternion()[:] for x in R_])[:,[1,2,3,0]]; lo=P.min(0);sp=P.max(0)-lo; sm=s.max()
        rec=np.zeros(len(P),np.dtype([('p','<u2',3),('a','u1'),('s','u1'),('q','<i2',4)])); rec['p']=np.round((P-lo)/sp*65535); rec['a']=np.round(A*255); rec['s']=np.round(s/sm*255); rec['q']=np.round(Q*32767)
        H_['grains'].append(dict(g=gg,m=m,shape=shp,n=len(P),lo=lo.tolist(),sp=sp.tolist(),sm=float(sm),o=add(rec)))
j=json.dumps(H_,separators=(',',':')).encode(); j+=b' '*((4-len(j)%4)%4); import base64; open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','site','box.json'),'w').write(json.dumps({'box':base64.b64encode(np.uint32(len(j)).tobytes()+j+bytes(out)).decode()})); print('bytes',len(out),'meshes',len(H_['meshes']))
for x in H_['meshes']: print(x['g'],x['m'],x['n'],x['t']//3,len(x['at']))
for x in H_['grains']: print(x['g'],x['m'],x['shape'],x['n'])
