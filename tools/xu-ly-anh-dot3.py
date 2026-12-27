# Ảnh gốc đợt 3 (<nguồn>/{cam,lua,tranh,phung,ren,anh}/*.png) → tách nền xám, cắt sát, xuất WebP vào assets/lib/img. Dùng: python3 tools/xu-ly-anh-dot3.py <nguồn>
import cv2, numpy as np, sys, os, glob
from scipy import ndimage as ndi
from PIL import Image
SRC=sys.argv[1]; OUT='assets/lib/img/'; FULL={'cam/bg','lua/bg','tranh/wall','tranh/canvas','tranh/lake','phung/bg','ren/bg'}
KEEP={'cam/mass-l','cam/mass-r','lua/silk-l','lua/silk-r'}   # giữ khung để hai nửa khớp nhau
SOLID={'cam/paper','cam/paper-wide','cam/box-closed','cam/box-open','cam/butterfly','lua/silk-l','lua/silk-r','lua/plaque','lua/shell-closed','lua/shell-open','tranh/cloth','tranh/box-closed','tranh/box-open','tranh/stroke','phung/seal','phung/lixi-closed','phung/lixi-open','ren/card','ren/env-closed','ren/env-open'}
FRAME={'tranh/frame-p','tranh/frame-w','tranh/frame-o','lua/frame','lua/ring'}   # chỉ khoét ô giữa, không khoét các mảng xám nhỏ trên khung
MAXW={'cam/mass-l':900,'cam/mass-r':900,'lua/silk-l':900,'lua/silk-r':900,'phung/phoenix':1000,'tranh/stroke':1200,'lua/swag':1200,'ren/band':1200,'phung/cloud':900}
# đợt 4: Thiên Nga, Khu Vườn, Vườn Ô Liu, Màn Nhung, Đăng Hoa, Nến Trắng
FULL|={'nga/ho','kv/vuon','vo/vai','nt/lua'}
SOLID|={'kv/la','nga/nga','nga/qua','kv/qua','kv/tra','vo/dia','vo/dao','vo/banh','mn/man','mn/hoa','dh/den','dh/pho','dh/qua','nt/nen','nt/sach','nt/qua'}
MAXW.update({'dh/pho':1200,'kv/la':1200,'mn/man':1000,'nga/coc':1000,'dh/mau-don':900,'dh/dao':900,'vo/canh':1000,'nt/lan':900,'nt/sach':950,'dh/den':420,'dh/long':420,'kv/tra':600,'kv/cong':620})
# đợt 4b: Băng Tinh, Voan Sương, Lanh Ô Liu, Hồng Nhung, Nắng Kem, Rạp Cũ
FULL|={'bt/bg','lo/lanh2','lo/page','hn/go','nk/tuong','rap/nen'}
SOLID|={'bt/qua','lo/qua','hn/ngan','hn/hong','hn/canh','nk/cua','nk/hoa','nk/qua','rap/ve','rap/bap'}
FRAME|={'bt/khung-o','bt/khung-d','lo/khung','rap/khung'}
MAXW.update({'vs/tham':1200,'vs/day':1200,'vs/voan':800,'vs/vong':900,'lo/khung':850,'lo/canh':850,'hn/ngan':1000,'rap/khung':900,'rap/ve':1000,'rap/may':640,'bt/hoa':520,'bt/khung-o':850,'bt/khung-d':850,'bt/den':800,'nk/cua':420,'nk/hoa':600})
# đợt 5: Vàng Bơ, Bưu Ảnh, Giấy Dó, Rượu Vang, Giai Điệu Tím
FULL|={'buu/giay','do/giay'}
SOLID|={'vb/qua','vb/hoa','buu/goi','buu/tem-hoa','buu/tem-chim','buu/tem-pho','do/nhat','do/xe-cham','do/xe-diep','do/xe-son','do/xe-vang'}
SOLID|={'gt/dia','rv/qua','dn/qua','tp/qua','nt2/qua','rn/man'}
MAXW.update({'gt/dia':900,'gt/can':420,'gt/tai-nghe':560,'rv/chum':1200,'rv/bo':700,'rv/canh':480,'rv/co':560,'rv/ly':700,'rn/man':1300,'cb/qua':620,'dn/qua':600,'tp/qua':600,'nt2/qua':620,'rv/qua':600})
MAXW.update({'buu/pho':1300,'buu/tem-hoa':300,'buu/tem-chim':300,'buu/tem-pho':300,'vb/hoa':560,'vb/qua':560,'buu/goi':600,'do/xe-cham':1228,'do/xe-diep':1100,'do/xe-son':1100,'do/xe-vang':1100,'do/uyen':860})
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
        if name in('tranh/frame-o','bt/khung-o','bt/khung-d','lo/khung','rap/khung'): sz=ndi.sum(near,lab,range(1,n+1)); bgm|=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>(w*h)*8e-5])&(sat<14)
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
    if name=='kv/cong':   # sắt đen trên nền xám nhạt: độ trong suốt suy từ độ tối
        f=im.astype(np.float32); b=max(4,f.shape[1]//160); bl=np.median(f[:b].mean(2)); a=np.clip((bl-f.mean(2)-12)/(bl-105),0,1).astype(np.float32); q=np.clip(a,.15,1)[...,None]; col=np.clip((f-(1-q)*bl)/q,0,255)*.8
    if name=='buu/pho':   # tranh bút sắt: giữ nét mực, bỏ nền trắng
        f=im.astype(np.float32); L=f.min(2); a=np.clip((246-L)/120,0,1).astype(np.float32); q=np.clip(a,.12,1)[...,None]; col=np.clip((f-(1-q)*255)/q,0,255)
    if name=='vs/voan':   # voan mỏng: nếp sáng thì dày, chỗ tối thì trong
        f=im.astype(np.float32); L=cv2.GaussianBlur(f.mean(2),(0,0),1.2); lo,hi=np.percentile(L,4),np.percentile(L,97); a=(.16+.62*np.clip((L-lo)/(hi-lo),0,1)).astype(np.float32); col=np.full(f.shape,255,np.float32)*np.array([.955,.98,1],np.float32)
    if name in('vs/qua','vs/tham','vs/day','vs/vong','bt/khung-o','bt/khung-d','bt/hoa'):   # voan, pha lê: chỗ ám xám nền thì chuyển sang trắng trong mờ
        L=col.mean(2); S=col.max(2)-col.min(2); k=(np.clip(((190 if name=='vs/qua' else 150)-L)/30,0,1)*np.clip((L-70)/25,0,1)*np.clip((26-S)/12,0,1)); k=cv2.GaussianBlur(k.astype(np.float32),(0,0),1); t=np.array([238,240,250] if name[:2]=='vs' else [252,244,236],np.float32); col=col*(1-k[...,None])+t*k[...,None]; a=a*(1-(.9 if name in('vs/tham','vs/day','vs/vong') else .55)*k)
    if name=='hn/ngan':   # dựng ngăn kéo cao: giữ gờ trên, gờ dưới và tay nắm, lòng ngăn lát gỗ cùng màu
        ys,xs=np.where(a>.5); c=np.clip(im[ys.min()+2:ys.max()-1,xs.min()+2:xs.max()-1],0,255).astype(np.float32); c=cv2.resize(c,(1000,452),interpolation=cv2.INTER_AREA); H=860; o=np.zeros((H,1000,3),np.float32); u=104
        mid=c[u:u+1].repeat(H,0)*0+cv2.GaussianBlur(c,(1,31),0)[u+20:u+21].repeat(H,0); g=cv2.resize(cv2.imread(SRC+'/hn/go.png'),(1000,1500)).astype(np.float32)[200:200+H]; r=c[120:330,110:250].reshape(-1,3); g=(g-g.reshape(-1,3).mean(0))*.9+r.mean(0)
        m=np.zeros((H,1000),np.float32); m[:,92:908]=1; m=cv2.GaussianBlur(m,(0,0),5)[...,None]; o=mid*(1-m)+g*m
        def dan(o,src,y,mk): mk=mk[...,None]; o[y:y+src.shape[0]]=o[y:y+src.shape[0]]*(1-mk)+src*mk
        k=np.ones((u,1000),np.float32); k[-24:]=np.linspace(1,0,24)[:,None]; dan(o,c[:u],0,k); dan(o,c[-u:],H-u,k[::-1])
        yy,xx=np.mgrid[:250,:1000]; e=np.clip(1.25-np.sqrt(((xx-500)/262)**2+((yy-125)/118)**2),0,.25)*4; dan(o,c[104:354],int(H*.62),e.astype(np.float32)); col=o; a=np.ones((H,1000),np.float32)
    if name=='mn/man': ys=np.where(a.max(1)>.5)[0]; a[int(ys.max()-(ys.max()-ys.min())*.017):]=0   # bỏ bóng xám dưới tua rua
    if name=='dh/den':   # quầng sáng ấm quanh đèn trời
        n=im.shape[1]//7; col=cv2.copyMakeBorder(col.astype(np.float32),n,n,n,n,cv2.BORDER_CONSTANT); a=cv2.copyMakeBorder(a.astype(np.float32),n,n,n,n,cv2.BORDER_CONSTANT)
        g=cv2.GaussianBlur(a,(0,0),n*.38)*.62; o=a+g*(1-a); col=(col*a[...,None]+np.array([60,150,255],np.float32)*(g*(1-a))[...,None])/np.maximum(o,1e-3)[...,None]; a=o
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
for d,f in(('cam','bg'),('lua','bg'),('tranh','canvas'),('ren','bg'),('vo','vai'),('nt','lua'),('bt','bg'),('lo','page'),('lo','lanh2'),('hn','go'),('nk','tuong'),('buu','giay'),('do','giay')):   # nền trang: ghép ảnh với bản lật dọc để lặp không lộ đường nối
    q=OUT+f'{d}/{f}.webp'
    if os.path.exists(q) and os.path.exists(SRC+f'/{d}/{f}.png'):
        i=Image.open(q).convert('RGB'); i.thumbnail((760,1200)); 
        if d in('lua','nt','vo','bt'): v=np.asarray(i).astype(np.float32); m=v.mean((0,1)); i=Image.fromarray(np.clip(m+5+(v-m)*(.7 if d=='vo' else .42),0,255).astype(np.uint8))   # nếp lụa dịu lại cho dễ đọc chữ
        o=Image.new('RGB',(i.width,i.height*2)); o.paste(i,(0,0)); o.paste(i.transpose(Image.FLIP_TOP_BOTTOM),(0,i.height)); o.save(OUT+d+({'page':'/page2.webp','lanh2':'/lanh2.webp'}.get(f,'/page.webp')),quality=74,method=6)

if os.path.exists(OUT+'vo/vai.webp') and os.path.exists(OUT+'kv/bong.webp'):   # mặt bàn: vải lanh + bóng lá
    v=Image.open(OUT+'vo/vai.webp').convert('RGBA'); b=Image.open(OUT+'kv/bong.webp').convert('RGBA'); sh=Image.new('RGBA',v.size)
    for x,y,k,r in((-260,-160,1000,0),(260,640,900,150)): t=b.resize((k,k)).rotate(r); t.putalpha(t.getchannel('A').point(lambda q:int(q*.5))); sh.alpha_composite(t.crop((max(0,-x),max(0,-y),k,k)),(max(0,x),max(0,y)))
    Image.alpha_composite(v,sh).convert('RGB').save(OUT+'vo/ban.webp',quality=78,method=6)
if os.path.exists(SRC+'/nga/ho.png'):   # chân hồ tan dần vào màu nền thiệp
    i=np.asarray(Image.open(SRC+'/nga/ho.png').convert('RGB').resize((900,1350))).astype(np.float32); k=np.clip((np.arange(1350)-930)/400,0,1)[:,None,None]; k=k*k*(3-2*k); Image.fromarray((i*(1-k)+np.array([234,241,246])*k).astype(np.uint8)).save(OUT+'nga/ho.webp',quality=80,method=6)
