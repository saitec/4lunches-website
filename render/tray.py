import sys,os; OUT=os.getcwd(); sys.path.insert(0,OUT); COLS,PX,SPP,NAME=int(sys.argv[-4]),int(sys.argv[-3]),int(sys.argv[-2]),sys.argv[-1]
exec(open('scene_final.py').read()); import post,logos,OpenEXR; from PIL import Image as PI
for q in list(S.objects):
    if q.type!='LIGHT': bpy.data.objects.remove(q)
ROWS=21//COLS; CX,CY=1.0,.8; TX,TY=COLS*CX/2,ROWS*CY/2; DEEP=.20; EDGE=.10; RAD=.16
def rr(ax,ay,rad,cnt=12):
    out=[]
    for kk,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for ii in range(cnt+1): an=TAU/4*(kk+ii/cnt); out.append((sx*(ax-rad)+rad*math.cos(an),sy*(ay-rad)+rad*math.sin(an)))
    return np.array(out)
ring=lambda grow,z,rad: np.array([(px,py,z) for px,py in rr(TX+grow,TY+grow,rad)])
put(polymesh('frame',*loft([ring(EDGE,-.06,RAD+EDGE),ring(EDGE,DEEP-.012,RAD+EDGE),ring(EDGE-.012,DEEP,RAD+EDGE-.012),ring(.022,DEEP,RAD+.02),ring(.008,DEEP-.010,RAD),ring(.004,-.01,RAD)]),BLACK))
put(polymesh('inlay',*loft([ring(.062,DEEP-.002,RAD+.062),ring(.060,DEEP+.003,RAD+.060),ring(.048,DEEP+.003,RAD+.048),ring(.046,DEEP-.002,RAD+.046)]),GOLD))
def bar(ax,ay,lx,ly): bevel(put(polymesh('bar',[(sx*lx,sy*ly,z) for z in (-.01,DEEP-.03) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],RED,False),None,(ax,ay,0)),.010)
for ii in range(1,COLS): bar(-TX+ii*CX,0,.020,TY)
for jj in range(1,ROWS): bar(0,-TY+jj*CY,TX,.020)
def floor(ii,jj,m):
    me=bpy.data.meshes.new('floor'); me.from_pydata([(-CX/2,-CY/2,0),(CX/2,-CY/2,0),(CX/2,CY/2,0),(-CX/2,CY/2,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[z],'uv',p) for z,p in enumerate([(0,0),(1,0),(1,1),(0,1)])]; me.materials.append(m); put(me,None,(-TX+(ii+.5)*CX,TY-(jj+.5)*CY,0))
for num in range(21):
    ii,jj=num%COLS,num//COLS
    if num==20: floor(ii,jj,RED); continue
    m=BLACK.copy(); n,l,bb=nodes(m); im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'{OUT}/logo-{logos.N[num][0]}.png'); im.image.colorspace_settings.name='Non-Color'; uvn=n.new('ShaderNodeTexCoord'); l.new(uvn.outputs['UV'],im.inputs[0]); im.extension='CLIP'
    au=n.new('ShaderNodeBsdfPrincipled'); au.inputs['Base Color'].default_value=(1.,.70,.33,1); au.inputs['Metallic'].default_value=.55; au.inputs['Roughness'].default_value=.36; au.inputs['Emission Color'].default_value=(1,.63,.27,1); au.inputs['Emission Strength'].default_value=.30
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.006; l.new(im.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],au.inputs['Normal'])
    mx=n.new('ShaderNodeMixShader'); l.new(im.outputs[0],mx.inputs[0]); l.new(bb.outputs[0],mx.inputs[1]); l.new(au.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0]); floor(ii,jj,m)
FULLX,FULLY=2*(TX+EDGE)+.02,2*(TY+EDGE)+.02; setup(PX,round(PX*FULLY/FULLX),SPP); S.render.film_transparent=True; S.render.use_motion_blur=False
cam=bpy.data.cameras.new('top'); co=bpy.data.objects.new('top',cam); S.collection.objects.link(co); S.camera=co; far=max(FULLX,FULLY)*2.2; co.location=(0,0,far+DEEP); cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36*far/FULLX; cam.clip_end=200
s_=max(TX,TY)/2.0
for lo in (KEY,RIM,FILL): lo.location=lo.location*s_; lo.data.energy*=s_*s_*1.0; lo.data.size*=s_*1.0; lo.data.size_y*=s_
bpy.context.view_layer.use_pass_mist=True
try: S.render.image_settings.media_type='MULTI_LAYER_IMAGE'
except Exception as ex_: print('media',ex_)
S.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; S.render.image_settings.color_depth='16'
sheen=area('sheen',(-.33*FULLX,.55*FULLY,far*1.6),(-.33*FULLX,.55*FULLY,0),FULLX*.62,float(os.environ.get('SHEEN','7'))*s_*s_,(1,.95,.9),FULLY*.7)
S.render.filepath=f'{OUT}/{NAME}.exr'; bpy.ops.render.render(write_still=True)
ch={}
for q in OpenEXR.File(f'{OUT}/{NAME}.exr',separate_channels=True).parts:
    for kk,vv in q.channels.items(): ch[kk]=vv.pixels
al=np.clip(ch['ViewLayer.Combined.A'],0,1); rgb=np.stack([ch['ViewLayer.Combined.'+c_] for c_ in 'RGB'],-1)/np.maximum(al,1e-3)[...,None]
pic=post.finish(rgb.astype(np.float32),np.zeros_like(al)); PI.fromarray(np.dstack([pic,(al*255+.5).astype(np.uint8)])).save(f'{OUT}/{NAME}.png'); print('DONE',NAME,pic.shape)
