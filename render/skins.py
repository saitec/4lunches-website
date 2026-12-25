# Surfaces with a life behind them: paint worn off the edges, grime in the corners, grain you could feel. Loaded by things.py before the objects.
def skin(name,top,under=(.03,.008,.005),rough=.2,wear=1.,chips=.0,metal=0.,metal_under=0.,grain='peel',depth=1.,coat=1.,tint=.25,fleck=0.,grime=.75,scale=1.,spots=None):
    m=mat(name,top,rough); n,l,b=nodes(m); N=lambda t:n.new('ShaderNode'+t); K=lambda x,s: l.new(x,s) if hasattr(x,'links') else setattr(s,'default_value',x)
    def M(op,*a,clamp=False):
        q=N('Math'); q.operation=op; q.use_clamp=clamp
        for i,x in enumerate(a): K(x,q.inputs[i])
        return q.outputs[0]
    def mixc(f,a,c):
        q=N('Mix'); q.data_type='RGBA'; K(f,q.inputs[0]); K(a if hasattr(a,'links') else (*a,1),q.inputs[6]); K(c if hasattr(c,'links') else (*c,1),q.inputs[7]); return q.outputs[2]
    tc=N('TexCoord').outputs['Object']
    def noi(s,d=4,st=(1,1,1),dist=0.):
        mp=N('Mapping'); mp.inputs['Scale'].default_value=st; l.new(tc,mp.inputs[0]); t=N('TexNoise'); t.inputs['Scale'].default_value=s*scale; t.inputs['Detail'].default_value=d; t.inputs['Distortion'].default_value=dist; l.new(mp.outputs[0],t.inputs['Vector']); return t.outputs[0]
    def vor(s,f='F1',rnd=1.):
        t=N('TexVoronoi'); t.feature=f; t.inputs['Scale'].default_value=s*scale; t.inputs['Randomness'].default_value=rnd; l.new(tc,t.inputs['Vector']); return t
    step=lambda x,a,w: M('DIVIDE',M('SUBTRACT',x,a),w,clamp=True)
    bv=N('Bevel'); bv.samples=6; bv.inputs[0].default_value=.045; ge=N('NewGeometry'); dt=N('VectorMath'); dt.operation='DOT_PRODUCT'; l.new(bv.outputs[0],dt.inputs[0]); l.new(ge.outputs['Normal'],dt.inputs[1]); edge=M('SUBTRACT',1.,dt.outputs['Value'])
    big,fine=noi(4.5,7),noi(17,8)
    mask=step(M('ADD',M('MULTIPLY',edge,1.6*wear),M('MULTIPLY',M('SUBTRACT',fine,.5),.9)),.17,.05) if wear else 0.
    if chips: c_=step(noi(8,6,dist=.4),.71-.07*chips,.012); mask=M('MAXIMUM',mask,c_)
    lo,hi=tuple(max(0,c*(1-tint*1.5)) for c in top),tuple(min(1,c*(1+tint)+tint*.02) for c in top); col=mixc(step(big,.30,.40),lo,hi); H=[]
    if grain=='peel': H=[(noi(38,2),.10)]
    if grain=='mache': H=[(noi(5,5),1.),(noi(30,6),.35),(noi(7,3,(1,1,9)),.30)]
    if grain=='leather': v=vor(58,'DISTANCE_TO_EDGE').outputs['Distance']; H=[(step(v,.0,.14),.30),(noi(9,6),.5)]; col=mixc(step(v,.0,.05),tuple(c*.5 for c in top),col)
    if grain=='fibre': f=noi(16,8,(1,14,14)); g_=noi(16,8,(14,1,14)); H=[(M('MAXIMUM',f,g_),.8),(noi(60,4),.4)]; col=mixc(step(f,.60,.05),col,tuple(c*.72 for c in top))
    if grain=='wood': f=noi(3.0,9,(1,16,16),.6); p=noi(30,4,(1,24,24)); H=[(f,.8),(p,.7)]; col=mixc(step(f,.36,.26),tuple(c*.38 for c in top),col); col=mixc(step(p,.60,.10),col,tuple(c*.45 for c in top))
    if grain=='glaze': v=vor(6.5,'DISTANCE_TO_EDGE').outputs['Distance']; line_=M('SUBTRACT',1.,step(M('ADD',v,M('MULTIPLY',M('SUBTRACT',fine,.5),.03)),.004,.010)); H=[(M('MULTIPLY',line_,-1.),.35),(noi(4,3),.4)]; col=mixc(M('MULTIPLY',line_,.75),col,(.20,.09,.04))
    if grain=='hammer': H=[(vor(9,'SMOOTH_F1').outputs['Distance'],1.),(noi(46,3),.10)]
    if grain=='brush': H=[(noi(20,5,(1,1,22)),.35),(noi(24,4,(26,1,1)),.12)]
    if spots: s_=vor(17); on=M('MULTIPLY',M('LESS_THAN',s_.outputs['Distance'],.15),step(noi(3,2),.44,.05)); col=mixc(on,col,spots)
    rg=M('ADD',M('MULTIPLY',step(noi(3.2,8,(1,2,1),1.),.36,.30),.16),rough)      # breath and fingers
    if metal: s=step(noi(5,9,(1,30,3),.3),.63,.02); s2=step(noi(5,9,(24,2,1),.4),.64,.02); sc=M('MAXIMUM',s,s2); rg=M('ADD',rg,M('MULTIPLY',sc,.22)); H.append((M('MULTIPLY',sc,-1.),.12)); col=mixc(M('MULTIPLY',step(big,.52,.22),.55),col,tuple(c*k for c,k in zip(top,(.46,.36,.30))))
    if wear or chips: col=mixc(mask,col,under); rg=M('ADD',M('MULTIPLY',rg,M('SUBTRACT',1.,mask)),M('MULTIPLY',mask,.42)); H.append((M('MULTIPLY',mask,-1.),.45)); K(M('MULTIPLY',M('SUBTRACT',1.,mask),coat),b.inputs['Coat Weight']); K(M('ADD',M('MULTIPLY',mask,metal_under),M('MULTIPLY',M('SUBTRACT',1.,mask),metal)),b.inputs['Metallic'])
    else: b.inputs['Coat Weight'].default_value=coat; b.inputs['Metallic'].default_value=metal
    if fleck: v=vor(60); sp=N('SeparateColor'); l.new(v.outputs['Color'],sp.inputs[0]); on=M('MULTIPLY',M('LESS_THAN',v.outputs['Distance'],M('MULTIPLY_ADD',sp.outputs[1],.24,.10)),M('LESS_THAN',sp.outputs[0],M('MULTIPLY',step(big,.40,.35),fleck))); col=mixc(on,col,(1.,.62,.22)); K(M('ADD',on,metal,clamp=True),b.inputs['Metallic'])
    if grime: ao=N('AmbientOcclusion'); ao.samples=6; ao.inputs['Distance'].default_value=.16; q=M('MULTIPLY',M('SUBTRACT',1.,ao.outputs['AO']),M('MULTIPLY',fine,grime*1.7),clamp=True); col=mixc(q,col,tuple(c*.16 for c in top)); rg=M('ADD',rg,M('MULTIPLY',q,.3))
    K(col,b.inputs['Base Color']); K(rg,b.inputs['Roughness']); b.inputs['Coat Roughness'].default_value=.06; h=None
    for x,k in H: x=M('MULTIPLY',x,k); h=x if h is None else M('ADD',h,x)
    if h is not None: bump(m,h,min(1.,.75*depth),.018*depth)
    return m
VERM=skin('worn vermilion',(.60,.018,.010),rough=.13,wear=1.1,chips=.35,grain='peel')
BLACK=skin('worn black',(.012,.006,.005),(.36,.020,.010),rough=.13,wear=1.0,grain='peel',fleck=.45,grime=0)
BR=skin('old brass',(.95,.62,.24),rough=.17,wear=0,metal=1.,grain='hammer',depth=.55,coat=0,tint=.10)
BRUSH=skin('turned brass',(.98,.66,.27),rough=.20,wear=0,metal=1.,grain='brush',depth=.5,coat=0,tint=.08)
CREAM=skin('crackled glaze',(.88,.76,.56),(.42,.22,.10),rough=.16,wear=.55,grain='glaze',coat=.8,tint=.12,spots=(.30,.13,.05))
CARD=skin('milk card',(.88,.78,.60),(.55,.36,.18),rough=.52,wear=.8,grain='fibre',depth=.6,coat=.12,tint=.10)
REDCARD=skin('printed red',(.60,.020,.012),(.78,.60,.40),rough=.42,wear=.9,chips=.7,grain='fibre',depth=.6,coat=.25)
KRAFT=skin('kraft',(.50,.29,.13),(.66,.46,.26),rough=.78,wear=.7,grain='fibre',depth=1.1,coat=0,tint=.18,spots=(.20,.09,.03))
PAPER=skin('washi',(.90,.82,.66),rough=.8,wear=0,grain='fibre',depth=1.3,coat=0,tint=.08,spots=(.55,.34,.15))
LEATHER=skin('red leather',(.44,.016,.010),(.62,.24,.10),rough=.34,wear=1.0,chips=.25,grain='leather',coat=.25)
HIDE=skin('black leather',(.020,.010,.008),(.34,.14,.06),rough=.38,wear=1.1,grain='leather',coat=.2)
MACHE=skin('papier mache',(.58,.018,.010),(.80,.60,.38),rough=.30,wear=0,chips=.55,grain='mache',depth=1.5,coat=.5)
GESSO=skin('gesso',(.90,.80,.62),rough=.5,wear=0,grain='mache',depth=.7,coat=.1,spots=(.55,.36,.18))
ENAMEL=skin('chipped enamel',(.60,.018,.010),(.055,.045,.04),rough=.12,wear=1.3,chips=1.,metal_under=.7,grain='peel')
TINW=skin('white enamel',(.88,.80,.66),(.06,.05,.045),rough=.16,wear=1.3,chips=.25,metal_under=.7,grain='peel')
WOODY=skin('cedar',(.74,.42,.19),(.36,.17,.07),rough=.46,wear=.6,grain='wood',depth=1.2,coat=.12,tint=.2)
CORD=skin('cord',(.66,.022,.012),rough=.62,wear=0,grain='fibre',depth=.6,coat=0,scale=2.); INK=skin('seal ink',(.62,.015,.006),(.9,.82,.66),rough=.5,wear=0,chips=.9,grain='fibre',depth=.4,coat=0)
_v,_f=None,None

SHELL=bpy.data.materials.new('shell'); SHELL.use_nodes=True; _n,_l=SHELL.node_tree.nodes,SHELL.node_tree.links; _n.clear(); _o=_n.new('ShaderNodeOutputMaterial'); _m=_n.new('ShaderNodeMixShader'); _a=_n.new('ShaderNodeBsdfTransparent'); _a.inputs[0].default_value=(1,.90,.78,1); _g=_n.new('ShaderNodeBsdfGlossy'); _g.inputs['Roughness'].default_value=.03; _f=_n.new('ShaderNodeLayerWeight'); _f.inputs[0].default_value=.42; _l.new(_f.outputs['Fresnel'],_m.inputs[0]); _l.new(_a.outputs[0],_m.inputs[1]); _l.new(_g.outputs[0],_m.inputs[2]); _l.new(_m.outputs[0],_o.inputs[0])
