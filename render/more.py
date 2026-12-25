# More small things, one for each inner page. Loaded by things.py.
HOT=mat('hot',(1,.6,.2),.4,Emission_Color=(1,.42,.08,1),Emission_Strength=9.); JADE=mat('jade',(.05,.30,.12),.25,Coat_Weight=1.); SLATE=mat('screen',(.03,.006,.005),.12,Coat_Weight=1.); LEAD=mat('lead',(.04,.035,.035),.4)
def rb(e,ax,ay,az,r,m,b=.03,loc=(0,0,0),rot=(0,0,0),k=6):
    n=12; O=lambda i:np.array([(sx*(ax-r)+(r-i)*math.cos(TAU/4*(q+j/n)),sy*(ay-r)+(r-i)*math.sin(TAU/4*(q+j/n))) for q,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for j in range(n+1)]); A=np.linspace(0,math.pi/2,k)
    return put(polymesh('rb',*loft([at(O(b*(1-math.sin(a))),-az+b*(1-math.cos(a))) for a in A]+[at(O(b*(1-math.cos(a))),az-b*(1-math.sin(a))) for a in A],True,True),m),e,loc,rot)
def grp(e,loc=(0,0,0),rot=(0,0,0)): g=empty('g'); g.parent=e; g.location=loc; g.rotation_euler=rot; return g
def word(e,s,size,m,loc,rot=(0,0,0),deep=.02,font='lunch.ttf'):
    c=bpy.data.curves.new('w','FONT'); c.body=s; c.font=bpy.data.fonts.load(OUT+'/'+font if font[0]!='/' else font); c.size=size; c.extrude=deep; c.bevel_depth=deep*.3; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(m); o=bpy.data.objects.new('w',c); S.collection.objects.link(o); o.parent=e; o.location=loc; o.rotation_euler=rot
def line(e,P,r,m,n=16):
    P=np.array(P,float)
    if m is not CORD or r<.0095: return tube(P,[r]*len(P),m,e,n)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; k=max(24,int(s[-1]/(r*.42))); u=np.linspace(0,s[-1],k); P=np.stack([np.interp(u,s,P[:,i]) for i in range(3)],1)
    for _ in range(6): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); a=np.cross(T[0],(0,0,1.) if abs(T[0][2])<.9 else (0,1.,0)); R=[]; q=np.linspace(0,TAU,30,endpoint=False)
    for p,t,w_ in zip(P,T,u): a=a-t*(a@t); a/=np.linalg.norm(a); b_=np.cross(t,a); rr_=r*(.80+.30*np.abs(np.cos(1.5*(q-w_/r*1.05)))**.8); R.append(p+rr_[:,None]*(np.cos(q)[:,None]*a+np.sin(q)[:,None]*b_))
    return put(polymesh('rope',*loft(R,True,True),m),e)
def bulb(e):
    turn([(.17,-.42),(.18,-.34),(.24,-.22),(.36,-.05),(.43,.12),(.445,.26),(.40,.44),(.28,.57),(.12,.635),(.001,.65)],SHELL,e,128)
    turn([(.001,-.86),(.07,-.85),(.09,-.80)],BLACK,e); turn([(.09,-.80),(.15,-.76)]+[(.172+.014*math.sin(z*62),z) for z in np.linspace(-.76,-.44,60)]+[(.185,-.42),(.17,-.40),(.001,-.40)],BRUSH,e)
    a=np.linspace(0,1,160); line(e,np.c_[.20*np.cos(a*math.pi),.045*np.sin(a*TAU*13),.16+.14*np.sin(a*math.pi)+.045*np.cos(a*TAU*13)],.010,HOT); line(e,[(.05,0,-.40),(.10,0,-.2),(.20,0,.18)],.009,BR); line(e,[(-.05,0,-.40),(-.10,0,-.2),(-.20,0,.18)],.009,BR); turn([(.001,.0),(.05,-.02),(.06,-.40)],SHELL,e); e.rotation_euler=(math.radians(18),math.radians(28),0); return 2,0,14
def carton(e):
    rb(e,.42,.42,.52,.03,CARD); rb(e,.424,.424,.20,.032,REDCARD,.004,(0,0,-.10)); rb(e,.4255,.4255,.008,.032,GOLD,.002,(0,0,.115)); rb(e,.4255,.4255,.008,.032,GOLD,.002,(0,0,-.315))
    z,t=.51,.92; V=[(-.41,-.41,z),(.41,-.41,z),(.41,.41,z),(-.41,.41,z),(-.41,-.02,t),(.41,-.02,t),(.41,.02,t),(-.41,.02,t),(-.18,0,.80),(.18,0,.80)]; o=put(polymesh('gable',V,[(0,1,5,4),(3,7,6,2),(1,9,5),(2,6,9),(1,2,9),(0,4,8),(3,8,7),(0,8,3)],CARD,False),e); bevel(o,.012); rb(e,.42,.022,.075,.015,CARD,.008,(0,0,.98))
    turn([(.001,.012),(.16,.012),(.172,0)],GOLD,e,96,(0,-.424,-.10),(math.pi/2,0,0)); turn([(.001,.020),(.10,.020),(.108,.01)],REDCARD,e,96,(0,-.424,-.10),(math.pi/2,0,0)); return 2,34,20
def tag(e):
    g=grp(e,rot=(math.radians(68),0,0)); O=np.array([(-.46,-.72),(.46,-.72),(.46,.42),(.20,.74),(-.20,.74),(-.46,.42)]); r=[]
    for z,k in((-.03,.985),(-.02,1),(.02,1),(.03,.985)): r.append(at(O*k,z))
    bevel(put(polymesh('tag',*loft(r,True,True),PAPER,False),g),.012); turn([(.10,.031),(.10,.042),(.055,.042),(.055,.02)],BR,g,64,(0,.50,0)); turn([(.055,.034),(.001,.034)],BLACK,g,64,(0,.50,0))
    word(g,'₹?',.62,INK,(0,-.16,.034),deep=.012,font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'); a=np.linspace(0,1,40); line(g,np.c_[.02+.5*np.sin(a*3)*a,.50+.75*a-.15*np.sin(a*5)*a,.05+.18*np.sin(a*math.pi)],.018,CORD); line(g,np.c_[-.02+.2*np.sin(a*4)*a,.50+.85*a,.05+.10*np.sin(a*math.pi)],.018,CORD); e.rotation_euler=(0,math.radians(-14),math.radians(16)); return 2,0,12
def jar(e):
    turn([(.001,-.56),(.42,-.56),(.47,-.52),(.48,-.40),(.48,.18),(.44,.30),(.40,.34),(.40,.42)],GLASS,e,128); turn([(.40,.42),(.375,.42),(.375,.34),(.42,.28),(.455,.16),(.455,-.40),(.44,-.50),(.40,-.53),(.001,-.53)],GLASS,e,128)
    turn([(.001,.62),(.10,.62),(.12,.60),(.12,.58)],BR,e); turn([(.44,.38),(.455,.39),(.455,.52),(.44,.545),(.30,.575),(.001,.58)],ENAMEL,e,128); r=np.random.default_rng(4); n=150; p=np.c_[r.uniform(-.3,.3,(n,2)),r.uniform(-.45,.35,n)]; R=.092
    for it in range(260):
        p[:,2]-=.004; d=p[:,None]-p[None]; dd=np.linalg.norm(d,axis=2)+np.eye(n)*9; p+=(d/dd[...,None]*np.clip(2*R-dd,0,None)[...,None]*.4).sum(1); k=np.hypot(p[:,0],p[:,1])/(.445-R); s=np.where(k>1,1/k,1); p[:,:2]*=s[:,None]; p[:,2]=np.maximum(p[:,2],-.525+R)
    p=p[p[:,2]<.16]; ms=[VERM,IVORY,GOLD,JADE,mat('orange',(.95,.30,.03),.2,Coat_Weight=1.)]
    for i,m in enumerate(ms): q=p[i::5]; put(mesh('sweets',(SV[None]*R*.97+q[:,None]).reshape(-1,3),(SF[None]+np.arange(len(q))[:,None,None]*len(SV)).reshape(-1,3),m),e)
    return 2,0,16
def switch(e):
    rb(e,.90,.52,.12,.12,BLACK,.05); rb(e,.80,.42,.004,.09,GOLD,.002,(0,0,.119)); rb(e,.785,.405,.006,.085,BLACK,.002,(0,0,.119)); rb(e,.56,.26,.03,.25,VERM,.02,(0,0,.115)); turn([(.225,0),(.225,.09),(.20,.13),(.10,.155),(.001,.16)],BR,e,128,(.29,0,.145)); e.rotation_euler=(0,0,math.radians(22)); return 2,0,40
def geta(e):
    for s,(x,y,z,rz) in((-1,(-.36,.10,0,.30)),(1,(.40,-.14,0,-.08))):
        g=grp(e,(x,y,z),(0,0,rz)); rb(g,.27,.66,.045,.17,WOODY,.03); [rb(g,.255,.045,.11,.02,WOODY,.012,(0,yy,-.15)) for yy in(.27,-.24)]; a=np.linspace(0,1,30)
        for k in(-1,1): line(g,np.c_[k*.235*np.sin(a*math.pi/2)**.8,.36-.62*a,.05+.20*np.sin(a*math.pi*.92)],.036,CORD)
        line(g,[(0,.36,.03),(0,.36,.10),(0,.34,.14)],.034,CORD)
    return 2,24,40
def pins(e):
    rb(e,.80,.60,.02,.05,PAPER,.01,(0,0,-.42)); a=np.linspace(0,1,40)
    line(e,np.c_[-.7+1.4*a,-.35+.25*np.sin(a*5)+.4*a,a*0-.397],.010,CORD); line(e,np.c_[-.55+.9*a,.45-.9*a+.1*np.sin(a*9),a*0-.397],.007,GOLD)
    for x,y,m,h,t in((-.36,-.10,VERM,.0,.10),(.12,.22,BR,.16,-.06),(.44,-.20,BLACK,-.06,-.16)): g=grp(e,(x,y,-.40),(t,t*1.3,0)); turn([(.001,0),(.014,.06),(.016,.5+h)],BR,g,24); turn([(.03,.46+h),(.075,.48+h),(.055,.54+h),(.07,.60+h),(.16,.66+h),(.205,.77+h),(.19,.88+h),(.12,.95+h),(.001,.975+h)],m,g,96)
    return 2,12,30
def soy(e):
    turn([(.001,-.62),(.30,-.62),(.345,-.58),(.35,-.50),(.33,-.30),(.25,-.05),(.155,.16),(.13,.26),(.135,.30)],SOY,e,128); turn([(.351,-.44),(.355,-.44),(.337,-.24),(.333,-.24)],CREAM,e,128); turn([(.12,.27),(.175,.28),(.185,.31),(.185,.42),(.165,.46),(.07,.50),(.001,.505)],VERM,e,96); turn([(.187,.33),(.190,.335),(.190,.345),(.187,.35)],GOLD,e,96)
    for s in(-1,1): line(e,[(s*.12,0,.40),(s*.22,0,.415),(s*.29,0,.43)],.036,VERM)
    turn([(.001,-.60),(.30,-.60),(.40,-.555),(.44,-.53),(.45,-.535),(.40,-.60),(.28,-.64),(.001,-.64)],CREAM,e,128,(.62,-.42,0)); turn([(.001,-.575),(.36,-.575)],SOY,e,96,(.62,-.42,0)); return 2,0,24
def lipstick(e):
    turn([(.001,-.72),(.20,-.72),(.215,-.70),(.215,-.14),(.20,-.12)],BLACK,e,96); turn([(.217,-.66),(.2195,-.655),(.2195,-.63),(.217,-.625)],GOLD,e,96); turn([(.19,-.13),(.19,.12),(.175,.135),(.15,.135)],BRUSH,e,96); a=np.linspace(0,TAU,96,endpoint=False); r=[]
    for k,z in((1,.10),(1,.26),(1,.34),(.985,.37),(.93,.39),(.6,.40)): sl=0 if z<.2 else 1; r.append(np.c_[.145*k*np.cos(a),.145*k*np.sin(a),z+sl*(.16+.16*k*np.cos(a))])
    put(polymesh('stick',*loft(r,closeB=True),skin('rouge',(.56,.010,.022),rough=.36,wear=0,grain='brush',depth=.35,coat=.2,tint=.08,grime=0)),e); g=grp(e,(.56,-.34,-.50),(0,math.pi/2,.5)); turn([(.19,-.40),(.215,-.40),(.225,-.38),(.225,.34),(.205,.36),(.001,.36)],BLACK,g,96); turn([(.227,-.36),(.2295,-.355),(.2295,-.32),(.227,-.315)],GOLD,g,96); turn([(.19,-.40),(.18,.3),(.001,.3)],BR,g,96); return 2,0,22
def spool(e):
    for z in(-.50,.50): turn([(.001,z-.07),(.38,z-.07),(.42,z-.04),(.42,z+.04),(.38,z+.07),(.10,z+.07),(.09,z+.05),(.001,z+.05)],WOODY,e,96)
    turn([(.31+.012*abs(math.sin(z*40*math.pi)),z) for z in np.linspace(-.43,.43,700)],CORD,e,96); a=np.linspace(0,1,70); line(e,np.c_[.32-.02*a+.62*a,-.10-.55*a+.22*np.sin(a*8),-.30-.27*np.minimum(1,a*3)],.013,CORD); g=grp(e,(.86,-.30,-.55),(math.pi/2-.05,0,-1.0)); turn([(.001,-.5),(.013,-.38),(.018,.36),(.018,.44),(.001,.47)],BR,g,24); e.rotation_euler=(0,0,.2); return 2,0,26
def phone(e):
    g=grp(e,rot=(math.radians(62),math.radians(-16),0)); rb(g,.44,.88,.055,.12,BR,.035); rb(g,.425,.865,.052,.11,BLACK,.02,(0,0,.008)); rb(g,.40,.84,.003,.095,SLATE,.001,(0,0,.060)); d=lambda x,y,r,m: turn([(r,.063),(r*.97,.075),(.001,.077)],m,g,72,(x,y,0))
    d(0,.34,.17,CREAM); d(-.18,-.50,.105,VERM); d(.18,-.50,.105,JADE); [rb(g,w,.022,.004,.02,GOLD if k==0 else CREAM,.002,(0,y,.066)) for k,(w,y) in enumerate(((.24,.06),(.15,-.04)))]
    for k in range(7): h=[.03,.07,.12,.08,.13,.06,.03][k]; rb(g,.014,h,.004,.013,GOLD,.002,(-.18+k*.06,-.24,.066))
    e.rotation_euler=(0,0,.22); return 2,0,8
def capsules(e):
    for (x,y,z,rx,rz),A,B in(((-.24,.14,.06,1.25,.5),skin('gel red',(.60,.018,.012),rough=.12,wear=0,grain='peel',grime=0,tint=.05),skin('gel',(.90,.80,.62),rough=.14,wear=0,grain='peel',grime=0,tint=.05,spots=(.62,.40,.2))),((.34,-.16,-.06,1.45,-.7),skin('gel',(.90,.80,.62),rough=.14,wear=0,grain='peel',grime=0,tint=.05,spots=(.62,.40,.2)),GOLD)):
        g=grp(e,(x,y,z),(rx,0,rz)); c=[(.23*math.sin(a),.32+.23*math.cos(a)) for a in np.linspace(math.pi/2,0.001,20)]; turn([(.23,-.02)]+c,A,g,96); turn([(.001,-.55)]+[(.218*math.sin(a),-.32-.218*math.cos(a)) for a in np.linspace(0.05,math.pi/2,20)]+[(.218,.0)],B,g,96)
    return 2,0,40
def coins(e):
    r=np.random.default_rng(5); c=[(.09,-.035),(.09,.035),(.12,.045),(.16,.030),(.30,.030),(.33,.045),(.36,.040),(.37,.02),(.37,-.02),(.36,-.040),(.30,-.03),(.12,-.045),(.09,-.035)]
    COIN=skin('old coin',(.92,.58,.21),rough=.24,wear=0,metal=1.,grain='mache',depth=.6,coat=0,tint=.16)
    def rays(at_,rot):
        g=grp(e,at_,rot); [rb(g,.055 if k%2 else .035,.006,.006,.005,COIN,.004,(.23*math.cos(a),.23*math.sin(a),.033),(0,0,a)) for k,a in enumerate(np.linspace(0,TAU,24,endpoint=False))]
    for k in range(9): turn(c,COIN,e,96,(*r.normal(0,.014,2),-.50+k*.085),(0,0,k))
    for k in range(4): turn(c,COIN,e,96,(.66+r.normal(0,.012),-.32+r.normal(0,.012),-.50+k*.085))
    rays((0,0,-.50+8*.085),(0,0,.1)); rays((.66,-.32,-.50+3*.085),(0,0,.4)); rays((-.44,-.42,-.18),(1.25,0,.35)); turn(c,COIN,e,96,(-.44,-.42,-.18),(1.25,0,.35)); return 2,0,30
def suitcase(e):
    rb(e,.72,.24,.50,.10,LEATHER,.07); n=[-.33,-.165,0,.165,.33]
    for x in n: rb(e,.018,.252,.512,.015,LEATHER,.01,(x*1.45,0,0))
    rb(e,.725,.012,.505,.1,BRUSH,.006); [rb(e,.09,.255,.09,.05,HIDE,.04,(sx*.64,0,sz*.42)) for sx in(-1,1) for sz in(-1,1)]; line(e,[(-.18,0,.50),(-.18,0,.60),(-.14,0,.645),(0,0,.655),(.14,0,.645),(.18,0,.60),(.18,0,.50)],.034,HIDE); [turn([(.001,-.04),(.07,-.04),(.08,0),(.07,.04),(.001,.04)],BLACK,e,48,(sx*.52,sy*.15,-.56),(0,math.pi/2,0)) for sx in(-1,1) for sy in(-1,1)]
    turn([(.001,.012),(.13,.012),(.14,0)],CARD,e,72,(.28,-.252,-.14),(math.pi/2,0,0)); turn([(.001,.018),(.07,.018),(.075,.01)],VERM,e,72,(.28,-.252,-.14),(math.pi/2,0,0)); return 2,28,18
def megaphone(e):
    g=grp(e,rot=(0,math.radians(64),0)); turn([(.09,-.62),(.12,-.60),(.13,-.45),(.16,-.20),(.24,.10),(.38,.38),(.50,.52)],ENAMEL,g,128); turn([(.50,.52),(.525,.53),(.525,.56),(.50,.565),(.48,.55),(.36,.38),(.22,.10),(.10,-.4),(.001,-.45)],TINW,g,128); turn([(.085,-.66),(.13,-.68),(.15,-.74),(.13,-.78),(.07,-.76),(.001,-.70)],BLACK,g,96); turn([(.10,-.66),(.10,-.60)],BR,g,96); turn([(.241,.10),(.252,.112),(.252,.13),(.250,.135)],GOLD,g,128)
    line(e,[(-.30,0,-.32),(-.24,-.02,-.46),(-.18,-.02,-.66),(-.13,-.02,-.80)],.062,BLACK); e.rotation_euler=(0,math.radians(-8),math.radians(-28)); return 2,0,16
def pencil(e):
    g=grp(e,rot=(0,math.radians(52),0)); h=[(.115,z) for z in(-.62,.52)]; q=lambda p,m,n=6: turn(p,m,g,n); bevel(put(polymesh('p',*loft([np.array([(.115*math.cos(a),.115*math.sin(a),z) for a in np.linspace(0,TAU,6,endpoint=False)]) for z in(-.60,.52)]),VERM,False),g),.018); q([(.116,.52),(.040,.80)],WOODY,64); q([(.040,.80),(.001,.94)],LEAD,48); q([(.118,-.60),(.124,-.61),(.118,-.65),(.124,-.69),(.118,-.73),(.12,-.76)],BRUSH,96); q([(.001,-.95),(.08,-.945),(.11,-.91),(.112,-.75)],mat('rubber',(.85,.28,.20),.7),96)
    a=np.linspace(0,1,120); line(e,np.c_[.72-1.25*a,-.34-.10*np.sin(a*3),-.60+.10*np.sin(a*26)*(1-a*.3)],.014,LEAD); return 2,-14,20
def parcel(e):
    rb(e,.62,.46,.36,.03,KRAFT,.02); rb(e,.022,.468,.368,.012,CORD,.006); rb(e,.628,.022,.368,.012,CORD,.006); rb(e,.624,.07,.004,.004,skin('tape',(.40,.24,.10),rough=.35,wear=0,grain='brush',depth=.4,coat=.1,tint=.1),.001,(0,0,.361)); a=np.linspace(0,TAU,50)
    for s in(-1,1): line(e,np.c_[s*(.20-.20*np.cos(a)),.10*np.sin(a)*s,.40+.10*np.sin(a/2)],.022,CORD); line(e,np.c_[np.linspace(0,s*.30,12),np.linspace(0,-.26,12),.40-.01*np.linspace(0,1,12)],.022,CORD)
    put(MESH['plum'],e,(0,0,.41),(0,0,0),(.42,)*3); rb(e,.17,.11,.004,.01,PAPER,.002,(.34,.26,.362),(0,0,.12)); return 2,32,30
def plane(e):
    V=[(0,-.95,0),(-.62,.62,.16),(-.09,.66,.05),(0,.62,-.26),(.09,.66,.05),(.62,.62,.16)]; o=put(polymesh('plane',V,[(0,2,1),(0,3,2),(0,4,3),(0,5,4)],PAPER,False),e); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.010; a=np.linspace(0,1,26)
    for k in range(9): t=.10+k*.105; p=lambda t:np.array([.10+.9*t,.55+.9*t-.5*t*t,-.10-.75*t+.35*t*t]); line(e,[p(t),p(t+.025),p(t+.05)],.010,GOLD)
    e.rotation_euler=(math.radians(-16),math.radians(20),math.radians(-52)); return 2,0,30
def abacus(e):
    for y in(-.50,.50): rb(e,1.0,.05,.09,.02,BLACK,.015,(0,y,0))
    for x in(-.96,.96): rb(e,.05,.54,.09,.02,BLACK,.015,(x,0,0))
    rb(e,.94,.026,.07,.01,BLACK,.01,(0,.20,0)); [turn([(.001,.004),(.018,.004),(.02,0)],GOLD,e,24,(x,.20,.071)) for x in(-.4,0,.4)]; r=np.random.default_rng(9)
    for k in range(9):
        x=-.80+k*.20; turn([(.013,-.47),(.013,.47)],WOODY,e,24,(x,0,0),(math.pi/2,0,0)); u=r.integers(0,5); ys=[-.40+i*.098 for i in range(4-u)]+[.105-i*.098 for i in range(u)]+[.27 if r.random()<.5 else .40]
        for y in ys: turn([(.02,-.044),(.05,-.040),(.092,-.004),(.092,.004),(.05,.040),(.02,.044)],VERM if k!=4 else GOLD,e,40,(x,y,0),(math.pi/2,0,0))
    e.rotation_euler=(0,0,math.radians(24)); return 2,0,42
def daruma(e):
    f=lambda z:.60*np.clip(1-np.abs((z+.04)/.68)**2.5,0,1)**.5*(1-.10*z); zz=np.linspace(-.66,.62,70); turn([(.001,-.665)]+[(max(f(z),.02),z) for z in zz]+[(.001,.625)],MACHE,e,160)
    def sp(u,z,k): a=-math.pi/2+u; R=f(z)*k; return (R*math.cos(a),R*math.sin(a),z)
    def patch(cu,cz,ru,rz,k,m,p=2.4):
        N=56; rings=[[sp(cu+ru*q*np.sign(math.cos(t))*abs(math.cos(t))**(2/p),cz+rz*q*np.sign(math.sin(t))*abs(math.sin(t))**(2/p),k-(.012 if q>.985 else 0)) for t in np.linspace(0,TAU,N,endpoint=False)] for q in(.03,.2,.4,.6,.8,.96,1.)]; put(polymesh('p',*loft([np.array(r) for r in rings],True),m),e)
    patch(0,.17,.66,.27,1.012,GESSO,3); patch(-.27,.21,.17,.11,1.028,GESSO,2); patch(.27,.21,.17,.11,1.028,GESSO,2); patch(-.25,.20,.075,.055,1.042,BLACK,2)
    for s in(-1,1):
        a=np.linspace(0,1,24); line(e,[sp(s*(.07+.42*t),.335+.055*math.sin(t*math.pi)-.02*t,1.035) for t in a],.026,BLACK); line(e,[sp(s*(.07+.40*t),.02-.06*t+.05*math.sin(t*math.pi),1.035) for t in a],.020,BLACK); line(e,[sp(s*(.85-.45*t),-.18-.30*t+.05*math.sin(t*7),1.02) for t in a],.013,GOLD); line(e,[sp(s*(1.0-.45*t),-.24-.26*t+.05*math.sin(t*7),1.02) for t in a],.013,GOLD)
    line(e,[sp(.10*(t*2-1),-.045,1.03) for t in np.linspace(0,1,12)],.012,INK); return 2,16,12
def specs(e):
    for s in(-1,1): t=np.linspace(0,TAU,97)[:-1]; turn([(.33+.045*math.cos(a),.035*math.sin(a)) for a in np.linspace(0,TAU,17)],BLACK,e,128,(s*.42,0,0),(math.pi/2,0,0)); turn([(.31,.006),(.001,.020)],GLASS,e,96,(s*.42,0,0),(math.pi/2,0,0)); turn([(.001,-.020),(.31,-.006)],GLASS,e,96,(s*.42,0,0),(math.pi/2,0,0)); line(e,[(s*.76,0,.08),(s*.80,.03,.09),(s*.80,.5,.10),(s*.78,1.0,.06),(s*.75,1.25,-.10)],.030,BLACK); turn([(.001,.02),(.022,.02),(.025,0)],GOLD,e,24,(s*.735,-.036,.09),(math.pi/2,0,0))
    line(e,[(-.12,0,.10),(-.05,0,.15),(.05,0,.15),(.12,0,.10)],.034,BLACK); e.rotation_euler=(0,0,math.radians(30)); return 2,0,26
def beads(e):
    n=26; P=[]; 
    for i in range(n): a=TAU*i/n+.12; P.append((.72*math.cos(a)*(1+.05*math.sin(3*a)),.52*math.sin(a)*(1+.07*math.cos(2*a)),.02*math.sin(5*a)))
    line(e,P+[P[0]],.012,CORD); v,f=sphere(40,26)
    for i,p in enumerate(P): b=i in(3,12,20); put(mesh('b',v*(.098 if b else .080),f,BR if b else VERM if i%2 else BLACK),e,p)
    g=P[20]; put(mesh('b',v*.125,f,IVORY),e,(g[0]-.02,g[1]-.17,0)); a=np.linspace(0,1,14); r=np.random.default_rng(2)
    for k in range(46): d=r.normal(0,.10); line(e,np.c_[g[0]-.02+d*a+r.normal(0,.012),g[1]-.28-.42*a,-.02+.05*np.sin(a*3)*r.uniform(0,1)],.0085,CORD,8)
    return 2,0,46
def cupphone(e):
    for x,y,rz,rx in((-.52,.16,.55,1.25),(.50,-.18,-2.3,1.05)): g=grp(e,(x,y,0),(rx,0,rz)); turn([(.22,-.32),(.235,-.32),(.32,.32),(.335,.335),(.335,.355),(.318,.362),(.305,.345),(.22,-.29),(.001,-.29)],CARD,g,128); turn([(.001,-.31),(.22,-.312)],CARD,g,96); turn([(.262,-.10),(.265,-.10),(.292,.10),(.289,.10)],REDCARD,g,128); turn([(.001,-.335),(.03,-.33),(.03,-.312)],GOLD,g,24)
    bpy.context.view_layer.update(); A=[q.matrix_world@Vector((0,0,-.33)) for q in S.objects if q.type=='EMPTY' and q.parent==e]; a=np.linspace(0,1,60); p,q=np.array(A[0]),np.array(A[1]); c=p[None]*(1-a)[:,None]+q[None]*a[:,None]; c[:,2]-=.30*np.sin(a*math.pi); c[:,1]+=.35*np.sin(a*math.pi)+.10*np.sin(a*TAU); line(e,c,.013,CORD); return 2,0,28
def bubble(e):
    g=grp(e,rot=(math.radians(74),0,0)); rb(g,.78,.54,.10,.26,MACHE,.06); V=[(-.42,-.46,-.07),(-.10,-.50,-.07),(-.50,-.86,-.05),(-.42,-.46,.07),(-.10,-.50,.07),(-.50,-.86,.05)]; bevel(put(polymesh('t',V,[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],VERM,False),g),.03); rb(g,.71,.47,.003,.22,GOLD,.001,(0,0,.100)); rb(g,.695,.455,.004,.21,MACHE,.001,(0,0,.100)); word(g,'why?',.62,GESSO,(0,.0,.108),deep=.035); e.rotation_euler=(0,0,math.radians(-20)); return 2,0,10
def lots(e):
    g=grp(e,rot=(0,math.radians(20),0)); H6=lambda k,z:np.array([(k*math.cos(a),k*math.sin(a),z) for a in np.linspace(0,TAU,6,endpoint=False)]); bevel(put(polymesh('box',*loft([H6(.33,-.62),H6(.33,.42),H6(.27,.42),H6(.27,-.55)],True,True),WOODY,False),g),.014)
    for z in(-.50,.30): bevel(put(polymesh('band',*loft([H6(.334,z-.05),H6(.346,z-.05),H6(.346,z+.05),H6(.334,z+.05)]),VERM,False),g),.006)
    r=np.random.default_rng(8)
    for k in range(15): a=r.uniform(0,TAU); q=.17*math.sqrt(r.random()); t=k==0; x,y=(0,-.05) if t else(q*math.cos(a),q*math.sin(a)); z=.36 if t else r.uniform(-.02,.10); m=rb(g,.022,.008,.52,.006,WOODY,.003,(x,y,z),(r.normal(0,.05),r.normal(0,.07),r.uniform(0,3))); rb(m,.0235,.0095,.055,.006,INK if t else CREAM,.002,(0,0,.47))
    return 2,18,22
def plate(e):
    turn([(.001,-.05),(.40,-.05),(.44,-.075),(.47,-.075),(.48,-.04),(.70,.04),(.86,.115),(.875,.13),(.86,.142),(.68,.075),(.46,.0),(.001,-.012)],CLAY,e,160); turn([(.852,.139),(.868,.146),(.88,.132),(.872,.122)],GOLD,e,160)
    for s in(-1,1): line(e,[(-1.02,-.10+s*.05,.155),(0,-.02+s*.055,.17),(1.05,.06+s*.075,.185)],.026,BLACK); line(e,[(.80,.041+s*.07,.181),(.84,.044+s*.071,.1815),(.88,.047+s*.072,.182)],.0285,GOLD)
    r=np.random.default_rng(1); p=np.c_[r.normal(.05,.16,(5,2)),np.full(5,.018)]; put(rice('left',r,p,np.tile([0,0,1.],(5,1)),.22,1.5),e); e.rotation_euler=(0,0,math.radians(26)); return 2,0,38
def balance(e):
    turn([(.001,-.72),(.40,-.72),(.43,-.70),(.43,-.66),(.38,-.64),(.12,-.60),(.05,-.52),(.035,-.40),(.035,.50),(.06,.54),(.06,.60),(.03,.66),(.001,.70)],BR,e,96); g=grp(e,(0,0,.56),(0,.13,0)); a=np.linspace(-1,1,40); tube(np.c_[a*.72,a*0,.05*(1-a**2)],[.034-.016*abs(q) for q in a],BR,g)
    for s,z in((-1,.56+.72*math.sin(.13)),(1,.56-.72*math.sin(.13))):
        x=s*.71; [line(e,[(x,0,z),(x+.14*math.cos(k),.14*math.sin(k),z-.28),(x+.28*math.cos(k),.28*math.sin(k),z-.56)],.006,GOLD,8) for k in(.5,2.6,4.7)]; turn([(.001,z-.66),(.14,z-.645),(.26,z-.585),(.305,z-.55),(.31,z-.54),(.295,z-.54),(.24,z-.575),(.12,z-.63),(.001,z-.64)],VERM if s<0 else BLACK,e,96,(x,0,0))
    put(MESH['plum'],e,(.71,0,.56-.72*math.sin(.13)-.52),(0,0,0),(.62,)*3); r=np.random.default_rng(3); zz=.56+.72*math.sin(.13)-.60; p=np.c_[-.71+r.normal(0,.085,300),r.normal(0,.085,300),zz+r.uniform(-.02,.03,300)]; put(rice('r',r,p,np.tile([0,0,1.],(300,1)),.6,1.3),e); e.rotation_euler=(0,0,math.radians(14)); return 2,0,18
MORE=dict(bulb=bulb,carton=carton,tag=tag,jar=jar,switch=switch,geta=geta,pins=pins,soy=soy,lipstick=lipstick,spool=spool,phone=phone,capsules=capsules,coins=coins,suitcase=suitcase,megaphone=megaphone,pencil=pencil,parcel=parcel,plane=plane,abacus=abacus,daruma=daruma,specs=specs,beads=beads,cupphone=cupphone,bubble=bubble,lots=lots,plate=plate,balance=balance)
