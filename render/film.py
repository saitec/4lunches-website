import sys,os,time; OUT=os.getcwd(); kind,part,parts=sys.argv[-3],int(sys.argv[-2]),int(sys.argv[-1])
exec(open('scene_final.py').read()); N=150; setup(*((1440,810,8) if kind=='W' else (600,1200,8))); film(N,kind=='W')
order=[N-1]
for step in (16,8,4,2,1): order+=[k for k in range(0,N,step) if k not in order]
for k in order[part::parts]:
    p=f'{OUT}/{kind}/{k:03d}.exr'
    if os.path.exists(p): continue
    t=time.time(); S.frame_set(k+10); S.render.filepath=p+'.part.exr'; bpy.ops.render.render(write_still=True); os.rename(p+'.part.exr',p); print('FRAME',k,round(time.time()-t,1),flush=True)
