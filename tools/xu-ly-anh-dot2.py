# Ảnh gốc (thư mục <nguồn>/{sen,hong,hy,thu,da,so,anh}/*.png) → tách nền, cắt sát, xuất WebP vào assets/lib/img. Dùng: python3 tools/xu-ly-anh-dot2.py <nguồn>
import cv2, numpy as np, sys, os, glob
from scipy import ndimage as ndi
from PIL import Image
SRC=sys.argv[1]; OUT='assets/lib/img/'; FULL={'sen/lake','hy/bg','da/bg'}
KEEP={'sen/bud','sen/half','sen/bloom'}            # giữ nguyên khung để ba nhịp hoa nở khớp nhau
SOLID={'hong/env-closed','hong/env-open','hong/plaque','hong/card-bow','hong/frame','thu/paper','thu/env-closed','thu/env-open','sen/box-closed','sen/box-open','hy/box-closed','hy/box-open','hong/vinyl'}
MAXW={'hong/frame':900,'thu/paper':900,'hy/gate':1000,'thu/branch-top':1200}
def cut(im,name):
    h,w=im.shape[:2]; f=im.astype(np.float32); s=max(1,round(w/1000*1)); b=max(4,w//160)
    border=np.concatenate([f[:b].reshape(-1,3),f[:,:b].reshape(-1,3),f[:,-b:].reshape(-1,3)]); g=border[(border.max(1)-border.min(1))<14]
    bg=np.median(g if len(g)>200 else border,0)
    d=np.sqrt(((f-bg)**2).sum(2)); d=cv2.GaussianBlur(d,(0,0),.6)
    sat=f.max(2)-f.min(2); near=(d<17)&(sat<22)
    lab,n=ndi.label(near); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    bgm=np.isin(lab,list(edge))
    if name not in SOLID:
        sz=ndi.sum(near,lab,range(1,n+1)); hole=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>(w*h)*6e-5]); bgm|=hole&(d<14)
    fg=~bgm
    l2,n2=ndi.label(fg); s2=ndi.sum(fg,l2,range(1,n2+1)); fg=np.isin(l2,[i+1 for i,v in enumerate(s2) if v>s2.max()*.002])
    if name in SOLID: fg=ndi.binary_fill_holes(ndi.binary_closing(fg,iterations=2))
    if name=='hong/vinyl':
        ys,xs=np.where(fg); cx,cy,r=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2,(xs.max()-xs.min()+ys.max()-ys.min())/4-1; yy,xx=np.mgrid[:h,:w]; a=np.clip(r-np.hypot(xx-cx,yy-cy)+.5,0,1).astype(np.float32); return f,a
    if name=='thu/paper': fg=ndi.binary_erosion(fg,iterations=max(2,w//230))
    ins=ndi.binary_erosion(fg,iterations=max(1,w//700)); band=ndi.binary_dilation(fg,iterations=1)&~ins
    a=fg.astype(np.float32); soft=np.clip((d-9)/36,0,1); a[band]=soft[band] if name not in SOLID else np.minimum(1,soft[band]*1.2)
    a=cv2.GaussianBlur(a,(3,3),0); aa=np.clip(a,.12,1)[...,None]; col=np.where(a[...,None]<.97,(f-(1-aa)*bg)/aa,f); return np.clip(col,0,255),a
def save(col,a,name,mw=760):
    im=np.dstack([col[...,::-1],a*255]).astype(np.uint8); mw=MAXW.get(name,mw)
    if name not in KEEP:
        ys,xs=np.where(a>.08); im=im[max(0,ys.min()-1):ys.max()+2,max(0,xs.min()-1):xs.max()+2]
    p=Image.fromarray(im); k=min(1,mw/p.width,1100/p.height)
    if k<1:
        q=np.asarray(p).astype(np.float32); q[...,:3]*=q[...,3:]/255; q=cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); al=np.maximum(q[...,3:],1)/255; q[...,:3]=np.where(q[...,3:]>1,q[...,:3]/al,0); p=Image.fromarray(np.clip(q,0,255).astype(np.uint8))
    os.makedirs(OUT+name.split('/')[0],exist_ok=True); p.save(OUT+name+'.webp',quality=84,method=6); return p.size
for fp in sorted(glob.glob(SRC+'/*/*.png')):
    name=os.path.relpath(fp,SRC)[:-4]; im=cv2.imread(fp)
    if name.startswith('anh/'):
        os.makedirs('assets/demo',exist_ok=True); p=Image.open(fp).convert('RGB'); p.thumbnail((860,1290)); p.save('assets/demo/'+name[4:]+'.webp',quality=80,method=6); continue
    if name in FULL: p=Image.open(fp).convert('RGB'); p.thumbnail((900,1400)); os.makedirs(OUT+name.split('/')[0],exist_ok=True); p.save(OUT+name+'.webp',quality=78,method=6); print(name,p.size); continue
    col,a=cut(im,name)
    if name=='thu/leaves':
        lab,n=ndi.label(ndi.binary_dilation(a>.3,iterations=4)); sz=ndi.sum(a>.3,lab,range(1,n+1)); ids=sorted(np.argsort(sz)[-6:]+1,key=lambda i:(ndi.center_of_mass(lab==i)[0]//(im.shape[0]/3),ndi.center_of_mass(lab==i)[1]))
        for k,i in enumerate(ids,1): print('leaf',k,save(col,a*(lab==i),f'thu/leaf-{k}',360))
        continue
    print(name,save(col,a,name))
b='assets/lib/img/sen/bloom.webp'
if os.path.exists(b):   # bông nở nhỏ cho ngày cưới trên lịch
    p=Image.open(b); w,h=p.size; q=p.crop((0,0,w,int(h*.46))); q=q.crop(q.getbbox()); q.thumbnail((160,160)); q.save('assets/lib/img/sen/ngay.webp',quality=84)
