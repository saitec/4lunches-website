import os,sys,json; OUT=os.getcwd(); exec(open('scene_final.py').read())
from bpy_extras.object_utils import world_to_camera_view as wv
def shot(wd,ht,wide):
    setup(wd,ht,1); pose(0,wide)
    for q in [PIECE]+list(PIECE.children_recursive)+list(STICKS.children_recursive): q.hide_set(True)
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); eye=CAM.matrix_world.translation.copy()
    pr=lambda p_: (lambda u: (u[0]*wd,(1-u[1])*ht))(wv(S,CAM,Vector(p_)))
    def seen(p_):
        p_=Vector(p_); d_=p_-eye; L_=d_.length; hit,loc,*_z=S.ray_cast(dg,eye,d_.normalized(),distance=L_-.012); return not hit
    def runs(pts,closed=False,tol=None):
        res=[];cur=[]
        for p_ in (list(pts)+[pts[0]] if closed else pts):
            if seen(p_): cur.append(pr(p_))
            else:
                if len(cur)>1: res.append(cur)
                cur=[]
        if len(cur)>1: res.append(cur)
        if closed and len(res)>1 and res[0][0]==res[-1][-1]: res[0]=res[-1]+res[0][1:]; res.pop()
        return res
    def dd(run):      # drop points that a straight line already covers
        def rdp(q_):
            if len(q_)<3: return q_
            A=np.array(q_); u=A[-1]-A[0]; n_=np.hypot(*u); D_=np.hypot(*(A-A[0]).T) if n_<1e-6 else abs(u[0]*(A[:,1]-A[0,1])-u[1]*(A[:,0]-A[0,0]))/n_; m_=int(D_.argmax())
            return rdp(q_[:m_+1])[:-1]+rdp(q_[m_:]) if D_[m_]>.22 else [q_[0],q_[-1]]
        q_=rdp(run); return 'M'+' '.join(f'{x_:.1f},{y_:.1f}' for x_,y_ in q_)
    out=[]
    ringpts=lambda ww,rr_,z_: [(float(x_),float(y_),z_) for x_,y_ in rrect(ww,rr_,24)]
    for tn in range(4):      # 0 is the bottom one
        z0=tn*H; big=[]
        for ww,zz in ((W+.004,z0+.012),(W+.004,z0+H-.048)):
            pts=ringpts(ww,R+.004,zz); fine=[]
            for A_,B_ in zip(pts,pts[1:]+pts[:1]):
                nn=max(1,int(math.dist(A_,B_)/.04)); fine+=[tuple(A_[c_]+(B_[c_]-A_[c_])*t_/nn for c_ in range(3)) for t_ in range(nn)]
            big+=runs(fine,True)
        # the two sides of the silhouette
        pj=[pr(q_) for q_ in ringpts(W,R,z0+.02)]; pk=[pr(q_) for q_ in ringpts(W,R,z0+H-.05)]; li=min(range(len(pj)),key=lambda i_:pj[i_][0]); ri=max(range(len(pj)),key=lambda i_:pj[i_][0]); big+=[[pj[li],pk[li]],[pj[ri],pk[ri]]]
        T_=[T4,T3,T2,T1][tn]; fineL=wavesof(T_,runs); out.append({'a':''.join(map(dd,big)),'b':''.join(dd(q_) for q_ in fineL)})
    big=[]
    for ww,rr_,zz in ((W+.014,R+.002,.039),):
        pts=ringpts(ww,rr_,4*H+.002+zz); fine=[]
        for A_,B_ in zip(pts,pts[1:]+pts[:1]):
            nn=max(1,int(math.dist(A_,B_)/.04)); fine+=[tuple(A_[c_]+(B_[c_]-A_[c_])*t_/nn for c_ in range(3)) for t_ in range(nn)]
        big+=runs(fine,True)
    top_=[pr(q_) for q_ in ringpts(W-.012,R-.01,4*H+.156)]; big.append(top_+top_[:1])
    out.append({'a':''.join(map(dd,big)),'b':''.join(dd(q_) for q_ in wavesof(LID,runs))})
    pose(260,wide); bpy.context.view_layer.update(); boxes=[]
    for T_ in (T1,T2,T3,T4): boxes.append('M'+' '.join('%.1f,%.1f'%pr(T_.matrix_world@Vector(q_)) for q_ in ringpts(W+.01,R+.01,H))+'Z')
    return {'packs':0,'w':wd,'h':ht,'tiers':out,'boxes':boxes}
def wavesof(e_,runs):
    res=[]
    for ch_ in e_.children:
        if not ch_.data or not ch_.data.name.startswith('waves'): continue
        me=ch_.data; V_=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',V_); V_=V_.reshape(-1,4,3); a_=(V_[:,0]+V_[:,1])/2; b_=(V_[:,2]+V_[:,3])/2; M_=ch_.matrix_world; cur=[]
        lift=Vector((0,0,.004)) if e_==LID else None
        def flush():
            if len(cur)>1: res.extend(runs(cur))
        for p_,q_ in zip(a_,b_):
            P_,Q_=M_@Vector(p_),M_@Vector(q_)
            if e_==LID: P_,Q_=P_+lift,Q_+lift
            else:
                for X_ in (P_,Q_): X_.x+=math.copysign(.004,X_.x) if abs(X_.x)>W-R else 0; X_.y+=math.copysign(.004,X_.y) if abs(X_.y)>W-R else 0
            if cur and (Vector(cur[-1])-P_).length>.002: flush(); cur=[]
            if not cur: cur.append(tuple(P_))
            cur.append(tuple(Q_))
        flush()
    return res
for nm,wd,ht,wide in (('wide',1440,810,True),('tall',600,1200,False)):
    j=json.dumps(shot(wd,ht,wide),separators=(',',':')); open(f'../film/line-{nm}.json','w').write(j); print('OK',nm,len(j),flush=True)
