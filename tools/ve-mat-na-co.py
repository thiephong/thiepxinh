# Mặt nạ vệt cọ khô: nhiều nét ngang chồng nhau, đầu nét xơ. → assets/lib/img/sen/mask-co.webp
import numpy as np, cv2
rng=np.random.default_rng(8); W,H=700,980; m=np.zeros((H,W),np.float32); y=26
while y<H-30:
    th=int(rng.integers(70,120)); x0=int(rng.integers(8,60)); x1=W-int(rng.integers(8,60)); tilt=rng.uniform(-14,14)
    for k in range(-th//2,th//2):
        e=abs(k)/(th/2); yy=y+k
        a=x0+rng.exponential(10+34*e**3); b=x1-rng.exponential(14+60*e**3); gap=rng.random()<.02+.5*max(0,e-.86)/.14
        if gap or not 0<=yy<H: continue
        for x in range(int(max(0,a)),int(min(W,b))):
            q=int(yy+tilt*(x/W-.5)); 
            if 0<=q<H: m[q,x]=1
    for _ in range(int(th*.3)):   # sợi lông cọ kéo dài
        k=int(rng.integers(-th//2,th//2)); L=int(rng.integers(10,46)); s=rng.random()<.5; q=y+k
        if 0<=q<H: cv2.line(m,(x1-10,q),(min(W-1,x1+L),q),1,int(rng.integers(1,3))) if s else cv2.line(m,(x0+10,q),(max(0,x0-L),q),1,int(rng.integers(1,3)))
    y+=int(th*rng.uniform(.62,.8))
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3))); m[60:H-60,90:W-110]=1
m=cv2.GaussianBlur(m,(0,0),.9)
im=np.zeros((H,W,4),np.uint8); im[...,3]=(np.clip(m,0,1)*255); from PIL import Image; import os
os.makedirs('assets/lib/img/sen',exist_ok=True); Image.fromarray(im).save('assets/lib/img/sen/mask-co.webp',quality=80,method=6)
