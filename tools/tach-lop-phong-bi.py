# Tách ảnh phong bì đóng/mở (AI) thành các lớp để làm hiệu ứng mở: lòng, thân trước, dấu sáp, nắp. Chạy từ thư mục gốc repo.
import cv2, numpy as np
from PIL import Image
D='assets/lib/img/decorations/'
C=np.array(Image.open(D+'lavender-envelope-closed.webp').convert('RGBA')); O=np.array(Image.open(D+'lavender-envelope-open.webp').convert('RGBA'))
W,H=760,482; k=744/753; tx,ty=8-15*k,478-793*k
pre=O.astype(np.float32); pre[...,:3]*=pre[...,3:]/255
o=cv2.warpAffine(pre,np.float32([[k,0,tx],[0,k,ty]]),(W,H),flags=cv2.INTER_AREA)
o[...,:3]=np.where(o[...,3:]>1,o[...,:3]*255/np.maximum(o[...,3:],1),o[...,:3]); o=np.clip(o,0,255).astype(np.uint8)
T=lambda pts:np.array([[x*k+tx,y*k+ty] for x,y in pts])
def poly(pts,feather=.7):
    m=np.zeros((H*4,W*4),np.uint8); cv2.fillPoly(m,[np.int32(np.array(pts)*4)],255,cv2.LINE_AA)
    return cv2.GaussianBlur(cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA),(0,0),feather)
def save(rgb,a,n,crop=None,q=86):
    im=np.dstack([rgb,a.astype(np.uint8)])
    if crop: im=im[crop[1]:crop[3],crop[0]:crop[2]]
    Image.fromarray(im).save(D+n+'.webp',quality=q,method=6); print(n,im.shape)
p=C[395:452,240:520,:3]; p=np.vstack([p,p[::-1]]); p=np.hstack([p,p[:,::-1]]); tex=np.tile(p,(5,3,1))[:H,:W]
low=cv2.GaussianBlur(tex,(0,0),25).astype(np.float32); tex=np.clip(tex-low+low.mean((0,1)),0,255)
V=[(0,326),(30,346),(60,367),(120,404),(180,440),(240,475),(290,507),(330,524),(393,545),(455,524),(480,514),(540,488),(600,455),(660,413),(720,373),(750,351),(779,330)]
lab=cv2.cvtColor(o[...,:3],cv2.COLOR_RGB2LAB).astype(int); cir=np.zeros((H,W),np.uint8); cv2.circle(cir,(round(393*k+tx),round(573*k+ty)),99,255,-1)
s=((lab[...,1]>np.median(lab[430:470,250:350,1])+7)&(cir>0)).astype(np.uint8)
s=cv2.morphologyEx(s,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8)); s=cv2.morphologyEx(s,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))
cs,_=cv2.findContours(s,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); s[:]=0; cv2.drawContours(s,[max(cs,key=cv2.contourArea)],-1,1,-1)
ys,xs=np.where(s); box=[int(v) for v in (xs.min()-4,ys.min()-4,xs.max()+5,ys.max()+5)]; print('seal box',box)
save(o[...,:3],cv2.GaussianBlur(cv2.erode(s,np.ones((5,5),np.uint8))*255,(0,0),1),'lav-env-seal',box)
save(o[...,:3],np.minimum(poly(np.vstack([T(V),[[W,H],[0,H]]])),o[...,3]),'lav-env-front')
save(np.clip(tex*np.array([.83,.79,.86]),0,255).astype(np.uint8),C[...,3],'lav-env-inner',q=80)
F=[(4,4),(6,40),(18,82),(40,117),(80,146),(120,170),(180,207),(240,246),(290,282)]; G=[(470,287),(520,256),(560,224),(620,191),(680,156),(715,120),(741,82),(751,40),(754,4)]
g=cv2.GaussianBlur(cv2.cvtColor(C[...,:3],cv2.COLOR_RGB2GRAY),(3,3),0).astype(float)
def edge(P,x0,x1):  # bám mép giấy xé: nơi sáng (nắp) chuyển sang tối (bóng)
    X=np.arange(x0,x1); y=np.interp(X,*np.array(P).T); out=[max(range(int(v)-13,int(v)+14),key=lambda t:g[t-5:t,x].mean()-g[t+1:t+7,x].mean()-abs(t-v)*.35) for x,v in zip(X,y)]
    q=np.pad(np.array(out,float),3,'edge'); return np.c_[X,[np.median(q[j:j+7]) for j in range(len(out))]]
pts=np.vstack([F[:3],edge(F[3:],42,290),[(300,290),(335,318),(378,334),(425,318),(460,293)],edge(G[:6],470,714),G[6:]])
h=np.zeros((H,W),np.uint8); cv2.circle(h,(376,292),96,255,-1); hm=cv2.GaussianBlur(h,(0,0),5)[...,None]/255.
lt=C[190:200,330:420,:3].mean((0,1)); t2=tex-tex.mean((0,1))+lt
save(np.clip(C[...,:3]*(1-hm)+t2*hm,0,255).astype(np.uint8),np.minimum(poly(pts,.6),C[...,3]),'lav-env-flap',(0,0,W,340))
