import sys,os; OUT=os.getcwd(); sys.path.insert(0,OUT); KIND,PX,SPP=sys.argv[-3],int(sys.argv[-2]),int(sys.argv[-1])
exec(open('scene_final.py').read()); import post,OpenEXR; from PIL import Image as PI
for q in list(S.objects):
    if q.type!='LIGHT': bpy.data.objects.remove(q)
TX,TY=(3.0,1.0) if KIND=='W' else (1.5,1.2); RAD=.20 if KIND=='W' else .17
def rr(ax,ay,rad,cnt=14):
    out=[]
    for kk,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for ii in range(cnt+1): an=TAU/4*(kk+ii/cnt); out.append((sx*(ax-rad)+rad*math.cos(an),sy*(ay-rad)+rad*math.sin(an)))
    return np.array(out)
ring=lambda inn,z: np.array([(px,py,z) for px,py in rr(TX-inn,TY-inn,max(RAD-inn,.05))])
# a lid seen from above: soft shoulder, flat top
put(polymesh('body',*loft([ring(.02,-.16),ring(0,-.14),ring(0,-.05),ring(.012,-.022),ring(.035,-.006),ring(.075,0)],closeB=False),BLACK))
for inn in (.115,.148): put(polymesh('line',*loft([ring(inn,-.001),ring(inn+.002,.0035),ring(inn+(.014 if inn<.12 else .006),.0035),ring(inn+(.016 if inn<.12 else .008),-.001)]),GOLD))
tm=bpy.data.meshes.new('top'); hx,hy=TX-.075,TY-.075; o_=rr(hx,hy,RAD-.075); tm.from_pydata([(float(a_),float(b_),0) for a_,b_ in o_],[],[tuple(range(len(o_)))]); uv=tm.uv_layers.new()
for z,lp in enumerate(tm.loops): v_=tm.vertices[lp.vertex_index].co; uv.data[z].uv=((v_.x+TX)/(2*TX),(v_.y+TY)/(2*TY))
m=BLACK.copy(); n,l,bb=nodes(m); uvn=n.new('ShaderNodeTexCoord'); out_=n['Material Output']; last=bb
def layer(path,build):
    global last
    im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(path); im.image.colorspace_settings.name='Non-Color'; l.new(uvn.outputs['UV'],im.inputs[0]); im.extension='CLIP'; im.interpolation='Cubic'
    sh=n.new('ShaderNodeBsdfPrincipled'); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.006; l.new(im.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],sh.inputs['Normal']); build(sh)
    mx=n.new('ShaderNodeMixShader'); l.new(im.outputs[0],mx.inputs[0]); l.new(last.outputs[0],mx.inputs[1]); l.new(sh.outputs[0],mx.inputs[2]); last=mx
def gold_(sh): sh.inputs['Base Color'].default_value=(1.,.70,.33,1); sh.inputs['Metallic'].default_value=.55; sh.inputs['Roughness'].default_value=.36; sh.inputs['Emission Color'].default_value=(1,.63,.27,1); sh.inputs['Emission Strength'].default_value=.30
def pearl_(sh):      # raden: slips of shell, each cut at its own angle, so each leans to its own colour. It has to read as white.
    vo=n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=5.5; tc=n.new('ShaderNodeMapping'); tc.inputs['Scale'].default_value=(TX*1.0,TY*2.1,1); l.new(uvn.outputs['UV'],tc.inputs[0]); l.new(tc.outputs[0],vo.inputs['Vector'])
    no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3.2; no.inputs['Detail'].default_value=3; no.inputs['Distortion'].default_value=1.6; l.new(tc.outputs[0],no.inputs['Vector'])
    ad=n.new('ShaderNodeMix'); ad.data_type='FLOAT'; ad.inputs[0].default_value=.62; l.new(vo.outputs['Color'],ad.inputs[2]); l.new(no.outputs[0],ad.inputs[3])
    ra=n.new('ShaderNodeValToRGB'); e_=ra.color_ramp.elements; e_[0].position=.22; e_[0].color=(.74,.93,.90,1); e_[1].position=.80; e_[1].color=(.95,.78,.90,1)
    for ps,co in ((.36,(.93,.97,.95,1)),(.48,(.98,.95,.93,1)),(.60,(.80,.86,1.,1)),(.70,(.97,.96,.97,1))): q_=e_.new(ps); q_.color=co
    l.new(ad.outputs[0],ra.inputs[0]); l.new(ra.outputs[0],sh.inputs['Base Color']); l.new(ra.outputs[0],sh.inputs['Emission Color']); sh.inputs['Emission Strength'].default_value=.17; sh.inputs['Metallic'].default_value=.25; sh.inputs['Roughness'].default_value=.22; sh.inputs['Coat Weight'].default_value=.6; sh.inputs['Coat Roughness'].default_value=.05
layer(f'{OUT}/plate-gold{KIND}.png',gold_); layer(f'{OUT}/plate-pearl{KIND}.png',pearl_); l.new(last.outputs[0],out_.inputs[0]); tm.materials.append(m); put(tm)
lim=(TX-.20,TY-.20); inside=lambda x,y: abs(x)<lim[0] and abs(y)<lim[1]
if KIND=='W': keep=lambda x,y: inside(x,y) and (y<-.42+.10*math.sin(2.1*x+.4)-.30*math.exp(-(x*x)/1.6) or y>.62+.08*math.sin(2.4*x)+.9*(1-min(1,max(0,(x-.9)/1.4))))
else: keep=lambda x,y: inside(x,y) and (y<-.83+.05*math.sin(4*x)+.16*abs(x/lim[0])**3*0 or y>.72+.9*(1-min(1,max(0,(x+.15)/1.0)))+.05*math.sin(4*x))
put(waves(lambda x,y:(x,y,.0032),keep,(-TX,TX,-TY,TY),None,rr=.15,th0=.0050))
FULLX,FULLY=2*TX+.02,2*TY+.02; setup(PX,round(PX*FULLY/FULLX),SPP); S.render.film_transparent=True; S.render.use_motion_blur=False
cam=bpy.data.cameras.new('top'); co=bpy.data.objects.new('top',cam); S.collection.objects.link(co); S.camera=co; far=max(FULLX,FULLY)*2.2; co.location=(0,0,far); cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36*far/FULLX; cam.clip_end=200
s_=max(TX,TY)/2.0
for lo in (KEY,RIM,FILL): lo.location=lo.location*s_; lo.data.energy*=s_*s_; lo.data.size*=s_; lo.data.size_y*=s_
bpy.context.view_layer.use_pass_mist=True; S.render.image_settings.media_type='MULTI_LAYER_IMAGE'; S.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; S.render.image_settings.color_depth='16'
sheen=area('sheen',(-.30*FULLX,1.05*FULLY,far*1.6),(-.30*FULLX,.62*FULLY,0),FULLX*.9,2.6*s_*s_,(1,.95,.9),FULLY*.6)
S.render.filepath=f'{OUT}/plate{KIND}.exr'; bpy.ops.render.render(write_still=True); ch={}
for q in OpenEXR.File(f'{OUT}/plate{KIND}.exr',separate_channels=True).parts:
    for kk,vv in q.channels.items(): ch[kk]=vv.pixels
al=np.clip(ch['ViewLayer.Combined.A'],0,1); rgb=np.stack([ch['ViewLayer.Combined.'+c_] for c_ in 'RGB'],-1)/np.maximum(al,1e-3)[...,None]
pic=post.finish(rgb.astype(np.float32),np.zeros_like(al)); PI.fromarray(np.dstack([pic,(al*255+.5).astype(np.uint8)])).save(f'{OUT}/plate{KIND}.png'); print('DONE',pic.shape)
