# Run after export.py: welds doubled points and drops hidden pieces, so box.json is about 14% smaller.
import json,base64,os,numpy as np; P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','site','box.json')
b=base64.b64decode(json.load(open(P))['box']); n=int(np.frombuffer(b,'<u4',1)[0]); h=json.loads(b[4:4+n]); D=b[4+n:]
out=bytearray()
def put(a):
    while len(out)%4: out.append(0)
    o=len(out); out.extend(a.tobytes()); return o
tb=ta=0
for m in h['meshes']:
    v=np.frombuffer(D,'<u2',m['n']*4,m['v']).reshape(-1,4); nn=np.frombuffer(D,'i1',m['n']*4,m['nn']).reshape(-1,4); i=np.frombuffer(D,'<u2' if m['w']==2 else '<u4',m['t'],m['i']).astype(int); tb+=m['n']
    key=(v[:,:3].astype(int)+2)//4 if m['m']=='gold' and m['n']>1000 else np.concatenate([v,nn],1).astype(int)
    u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    order=np.argsort(first); rank=np.empty_like(order); rank[order]=np.arange(len(order)); inv=rank[inv]; first=first[order]
    s=np.zeros((len(first),3)); np.add.at(s,inv,nn[:,:3].astype(float)); s/=np.maximum(np.linalg.norm(s,axis=1,keepdims=True),1e-6); N=np.zeros((len(first),4),'i1'); N[:,:3]=np.round(s*127)
    I=inv[i]; m['n']=len(first); ta+=m['n']; m['v']=put(v[first].astype('<u2')); m['nn']=put(N); w=2 if len(first)<65536 else 4; m['w']=w; m['i']=put(I.astype('<u2' if w==2 else '<u4'))
h['grains']=[g for g in h['grains'] if g['m']!='roe core']
for g in h['grains']: g['o']=put(np.frombuffer(D,'u1',g['n']*16,g['o']))
j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*((-(4+len(j)))%4)
json.dump({'box':base64.b64encode(np.uint32(len(j)).tobytes()+j+bytes(out)).decode()},open(P,'w')); print(tb,ta)
