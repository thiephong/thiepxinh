# Ảnh gốc đợt 3 (<nguồn>/{cam,lua,tranh,phung,ren,anh}/*.png) → tách nền xám, cắt sát, xuất WebP vào assets/lib/img. Dùng: python3 tools/xu-ly-anh-dot3.py <nguồn>
import cv2, numpy as np, sys, os, glob
from scipy import ndimage as ndi
from PIL import Image
SRC=sys.argv[1]; OUT='assets/lib/img/'; FULL={'cam/bg','lua/bg','tranh/wall','tranh/canvas','tranh/lake','phung/bg','ren/bg'}
KEEP={'cam/mass-l','cam/mass-r','lua/silk-l','lua/silk-r'}   # giữ khung để hai nửa khớp nhau
SOLID={'cam/paper','cam/paper-wide','cam/box-closed','cam/box-open','cam/butterfly','lua/silk-l','lua/silk-r','lua/plaque','lua/shell-closed','lua/shell-open','tranh/cloth','tranh/box-closed','tranh/box-open','tranh/stroke','phung/seal','phung/lixi-closed','phung/lixi-open','ren/card','ren/env-closed','ren/env-open'}
FRAME={'tranh/frame-p','tranh/frame-w','tranh/frame-o','lua/frame','lua/ring'}   # chỉ khoét ô giữa, không khoét các mảng xám nhỏ trên khung
MAXW={'cam/mass-l':900,'cam/mass-r':900,'lua/silk-l':900,'lua/silk-r':900,'phung/phoenix':1000,'tranh/stroke':1200,'lua/swag':1200,'ren/band':1200,'phung/cloud':900}
def cut(im,name):
    h,w=im.shape[:2]; f=im.astype(np.float32); s=max(1,round(w/1000*1)); b=max(4,w//160)
    border=np.concatenate([f[:b].reshape(-1,3),f[:,:b].reshape(-1,3),f[:,-b:].reshape(-1,3)]); g=border[(border.max(1)-border.min(1))<14]
    bg=np.median(g if len(g)>200 else border,0)
    d=np.sqrt(((f-bg)**2).sum(2)); d=cv2.GaussianBlur(d,(0,0),.6)
    sat=f.max(2)-f.min(2); near=(d<17)&(sat<22)
    lab,n=ndi.label(near); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    bgm=np.isin(lab,list(edge))
    if name in FRAME:
        c=lab[h//2,w//2]; bgm|=(lab==c)&near if c else bgm
        if name=='tranh/frame-o': sz=ndi.sum(near,lab,range(1,n+1)); bgm|=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>(w*h)*8e-5])&(sat<14)
    elif name not in SOLID:
        sz=ndi.sum(near,lab,range(1,n+1)); hole=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>(w*h)*6e-5]); bgm|=hole&(d<14)
    fg=~bgm
    l2,n2=ndi.label(fg); s2=ndi.sum(fg,l2,range(1,n2+1)); fg=np.isin(l2,[i+1 for i,v in enumerate(s2) if v>s2.max()*.002])
    if name in SOLID: fg=ndi.binary_fill_holes(ndi.binary_closing(fg,iterations=2))
    if name=='__':
        ys,xs=np.where(fg); cx,cy,r=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2,(xs.max()-xs.min()+ys.max()-ys.min())/4-1; yy,xx=np.mgrid[:h,:w]; a=np.clip(r-np.hypot(xx-cx,yy-cy)+.5,0,1).astype(np.float32); return f,a
    if name=='thu/paper': fg=ndi.binary_erosion(fg,iterations=max(2,w//230))
    if name.split('/')[0] in ('cam','lua','ren') and name not in ('cam/butterfly',): fg=ndi.binary_erosion(fg,iterations=max(2,w//400),border_value=1)   # vật màu nhạt trên nền xám: gọt viền ám xám
    ins=ndi.binary_erosion(fg,iterations=max(1,w//700)); band=ndi.binary_dilation(fg,iterations=1)&~ins
    a=fg.astype(np.float32); soft=np.clip((d-9)/36,0,1); a[band]=soft[band] if name not in SOLID else np.minimum(1,soft[band]*1.2)
    a=cv2.GaussianBlur(a,(3,3),0); aa=np.clip(a,.12,1)[...,None]; col=np.where(a[...,None]<.97,(f-(1-aa)*bg)/aa,f); return np.clip(col,0,255),a
LACE={'ren/band':206,'ren/corner':206,'ren/bow':236,'ren/card':206}   # ren, voan màu kem trên nền xám: độ trong suốt suy từ độ sáng, không để ám xám
def lace(im,name,col,a):
    f=im.astype(np.float32); h,w=f.shape[:2]; b=max(4,w//160); bg=np.median(np.concatenate([f[:b].reshape(-1,3),f[-b:].reshape(-1,3)]),0); L=f.mean(2); bl=bg.mean()
    al=np.clip((L-bl-7)/(LACE[name]-bl),0,1); al=np.where(ndi.binary_dilation(a>.02,iterations=2),al,0)
    if name=='ren/bow': al=al**.8
    if name=='ren/card': ys,xs=np.where(a>.5); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); m=np.zeros((h,w),np.float32); m[int(y0+(y1-y0)*.085):int(y1-(y1-y0)*.085),int(x0+(x1-x0)*.1):int(x1-(x1-x0)*.1)]=1; al=np.maximum(al,cv2.GaussianBlur(m,(0,0),3))
    q=np.clip(al,.15,1)[...,None]; c=np.clip((f-(1-q)*bg)/q,0,255); cream=np.array([222,236,246],np.float32); t=np.clip(1-al,0,1)[...,None]*.8; return c*(1-t)+cream*t,al.astype(np.float32)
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
    if name in FULL: p=Image.open(fp).convert('RGB'); p.thumbnail((900,1400)); p=Image.fromarray(np.clip(np.asarray(p)*np.array([.945,.86,.87]),0,255).astype(np.uint8)) if name=='ren/bg' else p; os.makedirs(OUT+name.split('/')[0],exist_ok=True); p.save(OUT+name+'.webp',quality=78,method=6); print(name,p.size); continue
    col,a=cut(im,name)
    if name in LACE: col,a=lace(im,name,col,a)
    sz=save(col,a,name); info=''
    if name in FRAME:   # ô trống của khung, tính theo % để đặt ảnh cưới
        al=np.asarray(Image.open(OUT+name+'.webp'))[...,3]>128; h,w=al.shape; l=w//2; r=w//2; t=h//2; b=h//2
        while l>0 and not al[h//2,l]: l-=1
        while r<w-1 and not al[h//2,r]: r+=1
        while t>0 and not al[t,w//2]: t-=1
        while b<h-1 and not al[b,w//2]: b+=1
        info=[round(100*l/w,1),round(100*t/h,1),round(100*(r-l)/w,1),round(100*(b-t)/h,1)]
    print(name,sz,info)
b=OUT+'ren/band.webp'
if os.path.exists(b): Image.open(b).convert('RGBA').rotate(90,expand=True).resize((260,1100)).save(OUT+'ren/vert.webp',quality=84,method=6)   # diềm ren dựng dọc cho mép cánh thiệp (răng cưa quay sang phải)
for d,f in(('cam','bg'),('lua','bg'),('tranh','canvas'),('ren','bg')):   # nền trang: ghép ảnh với bản lật dọc để lặp không lộ đường nối
    q=OUT+f'{d}/{f}.webp'
    if os.path.exists(q):
        i=Image.open(q).convert('RGB'); i.thumbnail((760,1200)); 
        if d=='lua': v=np.asarray(i).astype(np.float32); m=v.mean((0,1)); i=Image.fromarray(np.clip(m+5+(v-m)*.42,0,255).astype(np.uint8))   # nếp lụa dịu lại cho dễ đọc chữ
        o=Image.new('RGB',(i.width,i.height*2)); o.paste(i,(0,0)); o.paste(i.transpose(Image.FLIP_TOP_BOTTOM),(0,i.height)); o.save(OUT+d+'/page.webp',quality=74,method=6)
