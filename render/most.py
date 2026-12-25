# The second set of small things: the four box sizes, the tools of the trade, and a few shops. Loaded by things.py.
def box_(e,loc,ax,ay,az,m=None,lid=True,rim=True):
    g=grp(e,loc); rb(g,ax,ay,az,.10,m or BLACK,.025)
    if rim: rb(g,ax+.004,ay+.004,.012,.102,GOLD,.004,(0,0,az-.035))
    if lid: rb(g,ax+.018,ay+.018,.055,.11,VERM,.035,(0,0,az+.045)); put(MESH['plum'],g,(0,0,az+.10),(0,0,.3),(min(ax,ay)*1.35,)*3)
    return g
def one(e):
    box_(e,(0,0,-.10),.56,.46,.26); [line(e,[(-.70,-.62+s*.035,-.34),(.72,-.66+s*.05,-.34)],.020,BLACK) for s in(-1,1)]; return 2,30,28
def two(e):
    box_(e,(0,0,-.36),.60,.48,.22,lid=False); box_(e,(0,0,.10),.60,.48,.22); return 2,30,22
def three(e):
    for z in(-.60,-.20): box_(e,(0,0,z),.58,.46,.185,lid=False)
    box_(e,(.0,0,.20),.58,.46,.185); [line(e,[(s*.60,0,-.80),(s*.66,0,-.3),(s*.66,0,.34),(s*.40,0,.62),(0,0,.70)],.026,CORD) for s in(-1,1)]; return 2,30,18
def many(e):
    rb(e,.94,.42,.03,.04,WOODY,.015,(0,0,-.86))
    for x,n in((-.62,3),(0,5),(.62,4)):
        for k in range(n): box_(e,(x,0,-.70+k*.262),.28,.34,.115,lid=k==n-1)
    return 2.1,24,16
def nest(e):
    for k,(a,z) in enumerate(((.78,.0),(.60,.10),(.43,.20),(.27,.30))):
        h=.26; m=(BLACK,VERM,WOODY,CREAM)[k]; t=.035; g=grp(e,(0,0,-.30+z))
        for sx,sy,ax,ay in((1,0,t,a),(-1,0,t,a),(0,1,a,t),(0,-1,a,t)): rb(g,ax,ay,h,.012,m,.012,(sx*(a-t),sy*(a-t),0))
        rb(g,a-.01,a-.01,.02,.01,m,.008,(0,0,-h+.02))
    put(MESH['plum'],e,(0,0,.26),(0,0,.2),(.62,)*3); return 2,34,34
def drawers(e):
    rb(e,.78,.34,.60,.04,WOODY,.02)
    for r in range(4):
        for c in range(3):
            x,z=(c-1)*.50,.42-r*.28; m=VERM if (r,c)==(1,1) else BLACK; y=-.36 if m is BLACK else -.52; rb(e,.225,.16 if m is VERM else .03,.118,.02,m,.012,(x,y+(.13 if m is VERM else 0),z)); rb(e,.11,.006,.045,.008,PAPER,.002,(x,y-(.036),z+.030)); turn([(.001,.05),(.022,.045),(.028,.03),(.012,.0)],BR,e,32,(x,y-.03,z-.06),(math.pi/2,0,0))
    return 2,26,14
def dice(e):
    P={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
    for loc,rot,m,q,s,top,fr,sd in(((-.34,.10,-.06),(0,0,.45),IVORY,INK,.36,1,5,3),((.46,-.16,-.12),(0,0,-.35),VERM,GOLD,.30,4,2,6)):
        g=grp(e,loc,rot); rb(g,s,s,s,s*.24,m,s*.22,k=10)
        for n,f in((top,lambda x,y:((x,y,s),(0,0,0))),(fr,lambda x,y:((x,-s,y),(math.pi/2,0,0))),(sd,lambda x,y:((s,x,y),(0,math.pi/2,0)))):
            for a,b in P[n]: l,r=f(a*s*.5,b*s*.5); turn([(.001,.002),(s*.10*(2.0 if n==1 else 1),.002),(s*.125*(2.0 if n==1 else 1),-.006)],q,g,40,l,r)
    return 2,14,30
def signpost(e):
    turn([(.001,-.98),(.055,-.98),(.055,.86),(.001,.88)],WOODY,e,48); turn([(.001,.98),(.05,.96),(.085,.90),(.05,.85),(.001,.85)],GOLD,e,48); turn([(.001,-.90),(.30,-.92),(.34,-.98),(.001,-.98)],CLAY,e,72)
    for z,s,m,r,w,q in((.56,1,VERM,.12,'why?',GESSO),(.14,-1,BLACK,-.14,'when?',GOLD),(-.26,1,CREAM,-.10,'who?',BLACK)):
        g=grp(e,(0,-.075,z),(math.pi/2,0,r)); O=np.array([(-.30,-.155),(.62,-.155),(.80,0),(.62,.155),(-.30,.155)])*np.array([s,1]); O=O if s>0 else O[::-1]; bevel(put(polymesh('s',*loft([at(O,-.025),at(O,.025)],True,True),m,False),g),.014); word(g,w,.22,q,(s*.17,.0,.030),deep=.010)
    return 2.1,0,8
def sorter(e):
    rb(e,.86,.60,.05,.05,BLACK,.02,(0,0,-.22)); r=np.random.default_rng(11)
    for x in(-.84,-.28,.28,.84): rb(e,.022,.60,.15,.01,BLACK,.01,(x,0,-.08))
    for y in(-.58,0,.58): rb(e,.86,.022,.15,.01,BLACK,.01,(0,y,-.08))
    ms=[VERM,IVORY,GOLD,JADE,mat('orange2',(.95,.30,.03),.2,Coat_Weight=1.),BR]
    for k,(i,j) in enumerate([(i,j) for j in(0,1) for i in(0,1,2)]):
        n=(9,6,4,7,3,1)[k]
        for q in range(n):
            a=q*2.4; d=.055*math.sqrt(q)*1.55; turn([(.03,-.022),(.075,-.022),(.088,0),(.080,.022),(.055,.012),(.02,.012),(.02,-.012)],ms[k],e,48,((i-1)*.56+d*math.cos(a)*.95,(j-.5)*.58+d*math.sin(a),-.13+.035*(q%4)),(r.normal(0,.16),r.normal(0,.16),0))
    return 2,22,44
def mirror(e):
    g=grp(e,rot=(math.radians(72),math.radians(20),0)); turn([(.001,-.05),(.50,-.05),(.54,-.03),(.545,.02),(.52,.05),(.47,.05),(.455,.03)],VERM,g,128,(0,.30,0)); MIR=mat('looking glass',(.93,.80,.66),.34,Metallic=1.,Emission_Color=(1,.62,.42,1),Emission_Strength=.22); turn([(.457,.030),(.001,.052)],MIR,g,128,(0,.30,0)); turn([(.456,.032),(.468,.046),(.480,.052)],GOLD,g,128,(0,.30,0))
    rb(g,.065,.40,.032,.06,VERM,.026,(0,-.58,0)); rb(g,.070,.02,.036,.018,GOLD,.01,(0,-.28,0)); rb(g,.070,.02,.036,.018,GOLD,.01,(0,-.92,0)); a=np.linspace(0,TAU,30); line(g,np.c_[.10*np.sin(a),-1.06-.10*np.cos(a),a*0],.014,CORD); e.rotation_euler=(0,0,math.radians(-22)); return 2.1,0,10
def sieve(e):
    a=np.linspace(0,1,60)
    turn([(.56,.20),(.60,.20),(.61,.24),(.60,.30),(.56,.30),(.55,.25)],WOODY,e,128)
    for k in range(-10,11):
        x=k*.052; w=math.sqrt(max(.0,.56**2-x*x)); f=lambda y:.22-.42*(1-(x*x+y*y)/.56**2)**.6 if x*x+y*y<.56**2 else .22
        for q in(0,1): line(e,[((x,y) if q else (y,x))+(f(y),) for y in np.linspace(-w,w,26)],.0052,BR,6)
    rb(e,.36,.055,.032,.03,WOODY,.02,(.94,0,.25)); r=np.random.default_rng(3)
    for k in range(7): put(MESH['plum'],e,(r.uniform(-.22,.22),r.uniform(-.20,.20),.02+.02*k),tuple(r.uniform(0,3,3)),(.30,)*3)
    p=np.c_[r.normal(0,.16,(120,2)),r.uniform(-.62,-.58,120)]; put(rice('sv',r,p,np.tile([0,0,1.],(120,1)),.6,1.3),e); e.rotation_euler=(0,0,math.radians(-26)); return 2.2,0,28
def clip(e):
    g=grp(e,rot=(math.radians(66),0,0)); rb(g,.62,.84,.030,.07,WOODY,.018); rb(g,.54,.72,.012,.02,PAPER,.004,(0,-.06,.040)); rb(g,.24,.07,.05,.03,BRUSH,.02,(0,.76,.06)); turn([(.03,-.03),(.075,-.03),(.075,.03),(.03,.03)],BR,g,48,(0,.86,.06))
    for k in range(5):
        y=.42-k*.225; bevel(rb(g,.052,.052,.004,.012,LEAD,.002,(-.36,y,.054)),.001); rb(g,.041,.041,.005,.008,PAPER,.002,(-.36,y,.055)); rb(g,(.27,.20,.30,.16,.24)[k],.016,.003,.015,LEAD,.002,((-.22+(.27,.20,.30,.16,.24)[k]),y,.054))
        if k!=3: line(g,[(-.40,y+.01,.066),(-.365,y-.035,.066),(-.27,y+.085,.066)],.014,INK,10)
    e.rotation_euler=(0,0,math.radians(18)); return 2,0,14
def padlock(e):
    rb(e,.42,.19,.36,.12,BR,.05,(-.08,0,-.24)); a=np.linspace(0,math.pi,40); tube(np.r_[[(-.34,0,.0),(-.34,0,.30)],np.c_[-.08-.26*np.cos(a),a*0,.32+.26*np.sin(a)],[(.18,0,.30),(.18,0,.16)]],[.062]*44,BRUSH,e); turn([(.001,.012),(.12,.012),(.135,0)],VERM,e,64,(-.08,-.192,-.22),(math.pi/2,0,0)); turn([(.001,.016),(.036,.016),(.038,.01)],LEAD,e,32,(-.08,-.192,-.19),(math.pi/2,0,0)); rb(e,.014,.004,.055,.006,LEAD,.002,(-.08,-.206,-.25))
    g=grp(e,(.52,-.34,-.40),(.5,.25,-.5)); t=np.linspace(0,TAU,48); line(g,np.c_[.15*np.cos(t),t*0,.33+.15*np.sin(t)],.032,GOLD); line(g,[(0,0,.18),(0,0,-.34)],.030,GOLD); rb(g,.075,.018,.030,.01,GOLD,.008,(.085,0,-.30)); rb(g,.055,.018,.026,.01,GOLD,.008,(.075,0,-.20)); return 2,18,14
def whistle(e):
    g=grp(e,rot=(math.pi/2,0,math.radians(-24))); turn([(.001,-.20),(.38,-.20),(.42,-.17),(.42,.17),(.38,.20),(.001,.20)],VERM,g,128,(-.24,-.06,0)); rb(g,.40,.135,.17,.04,VERM,.03,(.30,.205,0)); rb(g,.10,.10,.145,.02,BRUSH,.02,(.70,.205,0)); rb(g,.075,.05,.13,.01,LEAD,.01,(.06,.325,0)); turn([(.001,.012),(.20,.012),(.215,0)],GOLD,g,96,(-.24,-.06,.20)); word(g,'!',.30,VERM,(-.24,-.06,.216),deep=.008); t=np.linspace(0,TAU,40); line(g,np.c_[-.68+.08*np.cos(t),.14+.08*np.sin(t),t*0],.018,BR)
    a=np.linspace(0,1,70); line(e,np.c_[-.62-.30*np.sin(a*3.6),-.05-.55*np.sin(a*math.pi),.20-.95*a+.25*np.sin(a*7)*a],.022,CORD); return 2,0,14
def letter(e):
    g=grp(e,rot=(math.radians(66),0,math.radians(-6))); rb(g,.80,.52,.014,.02,KRAFT,.008,(0,-.22,-.03)); rb(g,.64,.74,.010,.012,PAPER,.004,(0,.14,.0))
    rb(g,.80,.30,.014,.02,KRAFT,.008,(0,-.45,.032)); word(g,'why',.30,INK,(-.26,.62,.014),deep=.006)
    for k,w in enumerate((.50,.42,.47,.30)): rb(g,w,.016,.003,.014,LEAD,.002,(-.52+w,.36-k*.115,.012))
    turn([(.001,.03),(.10,.034),(.135,.022),(.145,.0)],VERM,g,60,(0,-.16,.045)); put(MESH['plum'],g,(0,-.16,.075),(0,0,.2),(.24,)*3); e.rotation_euler=(0,0,math.radians(20)); return 2,0,14
def books(e):
    z=-.62
    for k,(w,d,h,m,r) in enumerate(((.74,.52,.13,LEATHER,.0),(.68,.50,.09,BLACK,.14),(.70,.48,.15,CREAM,-.10),(.60,.44,.10,VERM,.20),(.56,.42,.08,HIDE,.02))):
        z+=h; g=grp(e,(0,0,z),(0,0,r)); rb(g,w-.03,d-.03,h-.022,.01,PAPER,.004,(.012,0,0)); [rb(g,w,d,.013,.02,m,.008,(0,0,s*(h-.013))) for s in(-1,1)]; rb(g,.016,d,h,.012,m,.012,(-w+.012,0,0)); [rb(g,.019,d*.99,.008,.005,GOLD,.003,(-w+.012,0,s*h*.62)) for s in(-1,1)]; rb(g,w*.45,.004,h*.42,.01,PAPER if m is not CREAM else VERM,.002,(-.1,-d+.026,0)) if h>.09 else None; z+=h
    line(e,[(.10,-.44,z-.16),(.11,-.50,z-.40),(.08,-.52,z-.62)],.016,CORD); return 2,-34,18
def blocks_(e):
    for (x,y,z),r,m,q,c in(((-.42,.05,-.36),.25,CREAM,VERM,'4'),((.38,.0,-.36),-.18,VERM,GESSO,'अ'),((-.02,.04,.31),.08,BLACK,GOLD,'?')):
        g=grp(e,(x,y,z),(0,0,r)); rb(g,.33,.33,.33,.06,m,.045)
        for l,t in(((0,-.336,0),(math.pi/2,0,0)),((.336,0,0),(math.pi/2,0,math.pi/2)),((0,0,.336),(0,0,0))): word(g,c,.44,q,l,t,deep=.010,font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if c=='4' or c=='?' else DEVA)
    return 2,16,20
def cassette(e):
    g=grp(e,rot=(math.radians(70),math.radians(-8),0)); rb(g,.86,.55,.075,.05,VERM,.022); rb(g,.70,.33,.004,.03,PAPER,.002,(0,.08,.077)); rb(g,.36,.12,.006,.11,BLACK,.003,(0,.02,.081))
    for s in(-1,1): turn([(.075,-.0),(.098,.0),(.098,.03),(.075,.03)],IVORY,g,48,(s*.24,.02,.075)); [rb(g,.012,.022,.012,.004,IVORY,.003,(s*.24+.07*math.cos(a),.02+.07*math.sin(a),.09),(0,0,a+math.pi/2)) for a in np.linspace(0,TAU,6,endpoint=False)]; turn([(.001,.003),(.03,.003),(.032,-.002)],BR,g,24,(s*.76,.44,.077)); turn([(.001,.003),(.03,.003),(.032,-.002)],BR,g,24,(s*.76,-.44,.077))
    rb(g,.50,.10,.014,.02,VERM,.01,(0,-.44,.080)); word(g,'call 07',.17,INK,(0,.28,.083),deep=.004); a=np.linspace(0,1,90); line(g,np.c_[-.30+.9*a,-.56-.30*np.sin(a*math.pi)+.09*np.sin(a*17),.05+.05*np.sin(a*11)],.012,LEAD); e.rotation_euler=(0,0,math.radians(-14)); return 2,0,10
def compass(e):
    turn([(.001,-.14),(.62,-.14),(.70,-.10),(.72,.02),(.70,.10),(.64,.12),(.62,.05)],BR,e,160); turn([(.62,.045),(.001,.045)],CREAM,e,128)
    for k in range(32): a=k*TAU/32; L=.05 if k%8 else .09; rb(e,L,.007 if k%8 else .014,.003,.004,INK if k%8==0 else LEAD,.001,(math.cos(a)*(.57-L),math.sin(a)*(.57-L),.048),(0,0,a))
    g=grp(e,(0,0,.085),(0,0,.62)); 
    for s,m in((1,VERM),(-1,BLACK)): bevel(put(polymesh('n',*loft([at(np.array([(-.07,0),(.07,0),(.0,s*.46)])[::s],z) for z in(-.008,.012)],True,True),m,False),g),.004)
    turn([(.001,.06),(.045,.05),(.055,.0)],GOLD,e,48,(0,0,.075)); l=grp(e,(0,.70,.0),(1.22,0,0)); turn([(.001,-.03),(.66,-.03),(.71,.0),(.70,.05),(.64,.05),(.60,.02),(.001,.02)],BR,l,160,(0,.70,0)); word(l,'why',.44,INK,(0,.70,.028),deep=.010); e.rotation_euler=(0,0,.3); return 2.3,0,30
def medal(e):
    g=grp(e,(0,0,-.34),(math.pi/2,0,0)); turn([(.001,-.05),(.44,-.05),(.48,-.03),(.48,.03),(.44,.05),(.40,.035),(.001,.035)],GOLD,g,128); word(g,'1',.62,VERM,(0,-.01,.045),deep=.030); [turn([(.001,.06),(.02,.055),(.026,.04)],BR,g,20,(.42*math.cos(a),.42*math.sin(a),0)) for a in np.linspace(0,TAU,40,endpoint=False)]; t=np.linspace(0,TAU,40); line(e,np.c_[.09*np.cos(t),t*0,.19+.09*np.sin(t)],.024,BR)
    for s in(-1,1):
        for k,(m,w) in enumerate(((VERM,.13),(IVORY,.045))): V=[(s*(.0)-w,-.02*s-k*.006-.012,.24),(s*0+w,-.02*s-k*.006-.012,.24),(s*.40+w,-.02*s-k*.006-.012,1.02),(s*.40-w,-.02*s-k*.006-.012,1.02)]; o=put(polymesh('r',V,[(0,1,2,3)],m,False),e); z=o.modifiers.new('s','SOLIDIFY'); z.thickness=.014
    e.rotation_euler=(0,0,math.radians(-16)); return 2.1,0,8
def burst(e):
    g=grp(e,rot=(math.radians(70),0,0)); n=18; O=np.array([((.80 if k%2 else .64)*math.cos(TAU*k/(2*n)),(.80 if k%2 else .64)*math.sin(TAU*k/(2*n))) for k in range(2*n)]); bevel(put(polymesh('b',*loft([at(O,-.06),at(O,.06)],True,True),VERM,False),g),.022); turn([(.50,.062),(.51,.070),(.53,.070),(.54,.062)],GOLD,g,128); word(g,'proven!',.285,GESSO,(0,.0,.066),(0,0,.16),deep=.028); e.rotation_euler=(0,0,math.radians(20)); return 2,0,10
def basket(e):
    a=np.linspace(0,TAU,120,endpoint=False)
    for k in range(9):
        z=-.52+k*.075; q=.52+.018*k; line(e,[((q*1.25+.018*math.sin(24*t+k*math.pi))*math.cos(t),(q*.85+.018*math.sin(24*t+k*math.pi))*math.sin(t),z) for t in np.r_[a,a[:1]]],.036,WOODY,10)
    for k in range(24): t=TAU*(k+.5)/24; line(e,[(.52*1.25*math.cos(t),.52*.85*math.sin(t),-.56),(.68*1.25*math.cos(t),.68*.85*math.sin(t),.10)],.020,WOODY,8)
    line(e,[(.68*1.25*math.cos(t),.68*.85*math.sin(t),.12) for t in np.r_[a,a[:1]]],.046,CORD); t=np.linspace(0,math.pi,50); line(e,np.c_[.82*np.cos(t),t*0,.12+.78*np.sin(t)],.040,CORD); rb(e,.62,.42,.02,.3,WOODY,.01,(0,0,-.55))
    turn([(.001,-.3),(.16,-.3),(.17,-.28),(.17,.24),(.10,.34),(.07,.44),(.001,.44)],JADE,e,64,(-.30,.05,.10),(0,.10,0)); turn([(.001,.44),(.075,.44),(.075,.54),(.001,.545)],GOLD,e,48,(-.30,.05,.10),(0,.10,0)); rb(e,.20,.11,.32,.02,REDCARD,.01,(.14,.12,.12),(0,-.08,.2)); rb(e,.204,.114,.05,.02,CREAM,.004,(.14,.12,.20),(0,-.08,.2)); put(MESH['plum'],e,(.38,-.14,.10),(.2,0,0),(1.0,)*3); put(MESH['plum'],e,(.02,-.24,.08),(.2,.4,0),(1.0,)*3); return 2.2,22,22
def teapot(e):
    prof=[(.001,-.46),(.30,-.46),(.34,-.42),(.52,-.26),(.60,-.04),(.56,.16),(.40,.30),(.26,.34)]; turn(prof,CLAYB,e,160); turn([(.27,.33),(.27,.37),(.20,.42),(.05,.46),(.001,.47)],CLAYB,e,128); turn([(.03,.45),(.03,.50),(.08,.54),(.085,.60),(.05,.64),(.001,.65)],GOLD,e,64); turn([(.602,-.05),(.606,-.04),(.602,-.02)],GOLD,e,160)
    tube([(.48,0,-.14),(.66,0,-.04),(.76,0,.12),(.84,0,.28),(.92,0,.32)],[.13,.10,.075,.06,.055],CLAYB,e); t=np.linspace(0,math.pi,50); line(e,np.c_[.44*np.cos(t),t*0,.24+.66*np.sin(t)],.042,CORD); [turn([(.03,-.05),(.07,-.05),(.07,.05),(.03,.05)],GOLD,e,32,(s*.43,0,.26),(math.pi/2,0,0)) for s in(-1,1)]
    turn([(.001,-.30),(.13,-.30),(.15,-.27),(.21,-.05),(.22,.0),(.205,.0),(.14,-.24),(.001,-.26)],CREAM,e,96,(-.70,-.46,-.18)); turn([(.001,-.03),(.196,-.03)],mat('tea',(.40,.16,.02),.05,Coat_Weight=1.),e,96,(-.70,-.46,-.18)); return 2.2,-12,18
def gears(e):
    def gear(R,n,m,loc,rot,hub):
        g=grp(e,loc,rot); O=[]
        for k in range(n):
            for u,r in((-.32,R*.86),(-.20,R),(.20,R),(.32,R*.86)): a=TAU*(k+u*.9+.25)/n; O.append((r*math.cos(a),r*math.sin(a)))
        O=np.array(O); bevel(put(polymesh('g',*loft([at(O,-.085),at(O,.085)],True,True),m,False),g),.014); turn([(R*.60,.086),(R*.62,.105),(R*.70,.105),(R*.72,.086)],m,g,128); turn([(.001,.15),(R*.16,.15),(R*.20,.13),(R*.20,.08)],hub,g,64); [turn([(.001,.090),(R*.10,.090),(R*.115,.084)],LEAD,g,40,(R*.42*math.cos(a),R*.42*math.sin(a),0)) for a in np.linspace(0,TAU,5,endpoint=False)]
    r=(math.radians(62),0,0); gear(.56,16,BR,(-.34,.0,-.12),r,VERM); gear(.35,10,VERM,(.50,.0,.10),r,GOLD); gear(.25,8,BLACK,(.16,.02,.60),r,GOLD); e.rotation_euler=(0,0,math.radians(14)); return 2.1,0,10
def car_(e):
    rb(e,.86,.38,.16,.12,VERM,.07,(0,0,-.16)); rb(e,.46,.33,.17,.12,VERM,.09,(-.06,0,.14)); rb(e,.40,.336,.105,.05,SLATE,.02,(-.06,0,.14)); rb(e,.468,.28,.10,.05,SLATE,.02,(-.06,0,.14)); rb(e,.03,.34,.18,.01,VERM,.01,(-.06,0,.13)); rb(e,.865,.385,.012,.12,GOLD,.004,(0,0,-.13)); [rb(e,.05,.36,.045,.03,BRUSH,.02,(s*.87,0,-.27)) for s in(-1,1)]
    for sx in(-.50,.50):
        for sy in(-1,1): turn([(.001,-.07),(.16,-.07),(.205,-.05),(.205,.05),(.16,.07),(.001,.07)],HIDE,e,64,(sx,sy*.36,-.32),(math.pi/2,0,0)); turn([(.001,.09),(.05,.085),(.10,.075),(.105,.06)],GOLD,e,48,(sx,sy*.36,-.32),(math.pi/2 if sy<0 else -math.pi/2,0,0))
    [turn([(.001,.04),(.05,.03),(.07,0)],CREAM,e,40,(.855,s*.24,-.13),(0,math.pi/2,0)) for s in(-1,1)]; turn([(.04,.0),(.04,.26),(.001,.26)],BR,e,32,(-.96,0,-.10),(0,-math.pi/2,0)) ; k=grp(e,(-1.06,0,-.10),(0,0,0)); [rb(k,.02,.075,.10,.03,BR,.012,(0,s*.09,0)) for s in(-1,1)]; return 2.3,34,20
def clapper(e):
    g=grp(e,rot=(math.radians(78),0,0)); rb(g,.78,.50,.035,.04,BLACK,.016,(0,-.18,0))
    for y,x in((.02,None),(-.32,None)): rb(g,.72,.008,.004,.004,CREAM,.002,(0,y,.036))
    for x in(-.24,.24): rb(g,.008,.165,.004,.004,CREAM,.002,(x,-.15-.0,.036))
    word(g,'take 2',.22,CREAM,(0,.165,.036),deep=.005); word(g,'why',.22,GOLD,(0,-.50,.036),deep=.005); word(g,'3',.26,CREAM,(-.48,-.15,.036),deep=.005); word(g,'7',.26,CREAM,(0,-.15,.036),deep=.005); word(g,'1',.26,CREAM,(.48,-.15,.036),deep=.005)
    for y,rz,px in((.40,0,-.78),(.50,.30,-.78)):
        h=grp(g,(px,y,0),(0,0,rz)); rb(h,.78,.075,.036,.02,CREAM,.012,(.78,0,0))
        for k in range(5): x=.16+k*.30; O=np.array([(x,-.076),(x+.14,-.076),(x+.22,.076),(x+.08,.076)]); put(polymesh('s',*loft([at(O,-.037),at(O,.038)],True,True),VERM,False),h)
    turn([(.001,.055),(.05,.05),(.06,.03)],BR,g,32,(-.70,.44,0)); e.rotation_euler=(0,0,math.radians(18)); return 2,0,8
DEVA='/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
CLAYB=skin('iron',(.075,.040,.034),(.40,.20,.10),rough=.42,wear=.5,grain='hammer',depth=1.1,coat=.25,tint=.2)
def shelf(e):
    rb(e,.90,.24,.028,.02,WOODY,.008,(0,0,.80)); rb(e,.90,.24,.028,.02,WOODY,.008,(0,0,-.80)); rb(e,.86,.24,.028,.02,WOODY,.008,(0,0,.0))
    for x in(-.88,.88): rb(e,.028,.24,.82,.02,WOODY,.008,(x,0,0))
    rb(e,.87,.02,.80,.01,WOODY,.004,(0,.22,0))
    for z,row in((.03,(1,2,1,0,0,1)),(-.77,(2,1,2,1,2,1))):
        for i,k in enumerate(row):
            x=-.70+i*.28
            if k==1: rb(e,.105,.105,.24,.02,VERM,.012,(x,-.03,z+.24)); rb(e,.107,.107,.07,.02,CREAM,.004,(x,-.03,z+.25)); rb(e,.107,.107,.006,.02,GOLD,.002,(x,-.03,z+.335))
            if k==2: turn([(.001,0),(.11,0),(.115,.02),(.115,.36),(.07,.42),(.06,.44),(.001,.44)],GESSO,e,64,(x,-.03,z)); turn([(.001,.52),(.07,.52),(.075,.50),(.075,.43),(.001,.43)],GOLD,e,64,(x,-.03,z)); turn([(.1165,.10),(.1175,.11),(.1175,.27),(.1165,.28)],VERM,e,64,(x,-.03,z))
    rb(e,.17,.006,.045,.01,GOLD,.003,(.28,-.245,-.0)); return 2.2,-22,10
def mended(e):
    prof=[(.001,-.40),(.26,-.40),(.28,-.38),(.27,-.33),(.34,-.30),(.55,-.18),(.72,.02),(.82,.26),(.85,.42),(.83,.435),(.80,.42),(.77,.26),(.67,.05),(.50,-.13),(.28,-.24),(.001,-.26)]
    g=grp(e,(0,0,0),(math.radians(8),math.radians(-6),0)); turn(prof,BLACK,g,160); R=np.array(prof[4:9]); r=np.random.default_rng(5)
    def on(a,z): return ((np.interp(z,R[:,1],R[:,0])+.004)*math.cos(a),(np.interp(z,R[:,1],R[:,0])+.004)*math.sin(a),z)
    def crack(a0,z0,a1,z1,w=.026):
        n=9; P=[(a0+(a1-a0)*t+(r.uniform(-.07,.07) if 0<i<n-1 else 0),z0+(z1-z0)*t+(r.uniform(-.03,.03) if 0<i<n-1 else 0)) for i,t in enumerate(np.linspace(0,1,n))]
        Q=[on(p[0]+(q[0]-p[0])*k/6,p[1]+(q[1]-p[1])*k/6) for p,q in zip(P,P[1:]) for k in range(6)]+[on(*P[-1])]; line(g,Q,w,GOLD); return P
    c=-math.pi/2; A=crack(c+.45,.42,c-.10,-.02); crack(c-.10,-.02,c-.95,.42); crack(c-.10,-.02,c+.12,-.29); crack(c-.10,-.02,c+1.15,.10,.02); crack(A[4][0],A[4][1],c+1.0,.42,.018)
    return 2,0,9
MOST=dict(shelf=shelf,mended=mended,one=one,two=two,three=three,many=many,nest=nest,drawers=drawers,dice=dice,signpost=signpost,sorter=sorter,mirror=mirror,sieve=sieve,clip=clip,padlock=padlock,whistle=whistle,letter=letter,books=books,blocks=blocks_,cassette=cassette,compass=compass,medal=medal,burst=burst,basket=basket,teapot=teapot,gears=gears,car=car_,clapper=clapper)
