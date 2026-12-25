import sys,os,glob; sys.path.insert(0,os.getcwd()); import post; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
def f(p):
    o=p[:-3]+'png'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime('post.py'): Image.fromarray(post.finish(*post.read(p),seed=int(os.path.basename(p)[:3]))).save(o)
if __name__=='__main__':
    with ProcessPoolExecutor(int(sys.argv[1])) as e: list(e.map(f,sorted(p for p in glob.glob('[WT]*/*.exr') if 'part' not in p)))
