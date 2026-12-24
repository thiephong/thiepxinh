# Vẽ cửa tròn 囍, dải mây, viền xé (SVG) cho Song Hỷ và Thu Phong. Chạy từ thư mục gốc repo.
import math, os, random
os.makedirs('assets/lib/img/hy',exist_ok=True); os.makedirs('assets/lib/img/thu',exist_ok=True)
G=lambda w,h:f'<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="{w}" y2="{h}"><stop offset="0" stop-color="#fbe7ae"/><stop offset=".3" stop-color="#c8923f"/><stop offset=".55" stop-color="#f7dd9c"/><stop offset="1" stop-color="#a86f28"/></linearGradient><radialGradient id="r" gradientUnits="userSpaceOnUse" cx="{w}" cy="{h/2}" r="{h/2}"><stop offset="0" stop-color="#a81722"/><stop offset=".7" stop-color="#8a0f19"/><stop offset="1" stop-color="#5e0810"/></radialGradient></defs>'
def out(p,w,h,b): open('assets/lib/img/'+p+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{G(w,h)}{b}</svg>')
def hy(x,y,s):   # một chữ 喜 dựng bằng nét chữ nhật, ô 60x100
    R=lambda a,b,c,d:f'<rect x="{x+a*s:.1f}" y="{y+b*s:.1f}" width="{c*s:.1f}" height="{d*s:.1f}" fill="url(#g)"/>'
    box=lambda a,b,c,d,t=6:R(a,b,c,t)+R(a,b+d-t,c,t)+R(a,b,t,d)+R(a+c-t,b,t,d)
    return R(2,8,56,6)+R(27,0,6,30)+R(10,24,40,6)+box(11,36,38,18)+R(18,57,6,9)+R(36,57,6,9)+R(0,65,60,6)+box(11,76,38,24)
# cánh cửa trái: nửa hình tròn bán kính 160
w,h=160,320; d=f'<path d="M160 0A160 160 0 0 0 160 320Z" fill="url(#r)"/>'
d+=f'<path d="M160 9A151 151 0 0 0 160 311" fill="none" stroke="url(#g)" stroke-width="2"/><path d="M160 17A143 143 0 0 0 160 303" fill="none" stroke="url(#g)" stroke-width=".9"/>'
for i in range(5):
    for k in range(-1,9):
        cx,cy=k*36+(i%2)*18,300-i*13
        if (cx-160)**2+(cy-160)**2<140**2: d+=''.join(f'<path d="M{cx-r} {cy}A{r} {r} 0 0 1 {cx+r} {cy}" fill="none" stroke="url(#g)" stroke-width=".8" opacity=".55"/>' for r in (17,11,5))
d+=hy(76,62,1.35)
open('assets/lib/img/hy/canh-cua.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{G(w,h)}<clipPath id="c"><path d="M160 0A160 160 0 0 0 160 320Z"/></clipPath><g clip-path="url(#c)">{d}</g><rect x="158" y="10" width="2" height="300" fill="url(#g)"/></svg>')
b=hy(0,0,1)+hy(60,0,1); out('hy/song-hy',120,100,b)
# dải mây: vòng cung xếp lớp, màu kem, dùng làm mép chuyển nền
def may(name,fill,line):
    w,h=430,70; b=''
    for row,(yy,r) in enumerate(((30,34),(48,34))):
        for k in range(-1,9):
            cx=k*60+(row%2)*30+8; b+=f'<circle cx="{cx}" cy="{yy+16}" r="{r}" fill="{fill}"/>'+''.join(f'<path d="M{cx-q} {yy+16}A{q} {q} 0 0 1 {cx+q} {yy+16}" fill="none" stroke="{line}" stroke-width="1.2" opacity=".75"/>' for q in (r-2,r-10,r-18))
    b+=f'<rect y="64" width="{w}" height="8" fill="{fill}"/>'; out(name,w,h,b)
may('hy/may-kem','#fbf0dc','#d6a552'); may('hy/may-do','#7a0d16','#c8923f')
# khung bát giác vàng
w,h=300,360; P=lambda m,c:f'M{m+c} {m}H{w-m-c}L{w-m} {m+c}V{h-m-c}L{w-m-c} {h-m}H{m+c}L{m} {h-m-c}V{m+c}Z'
out('hy/khung',w,h,f'<path d="{P(3,54)}" fill="none" stroke="url(#g)" stroke-width="3"/><path d="{P(11,52)}" fill="none" stroke="url(#g)" stroke-width="1"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="url(#g)"/>' for x,y in ((57,3),(243,3),(57,357),(243,357))))
w,h=390,320; out('hy/khung-ngang',w,h,f'<path d="{P(3,44)}" fill="none" stroke="url(#g)" stroke-width="3"/><path d="{P(11,42)}" fill="none" stroke="url(#g)" stroke-width="1"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="url(#g)"/>' for x,y in ((47,3),(343,3),(47,317),(343,317))))
# mặt nạ mép giấy xé cho ảnh (Thu Phong)
random.seed(5); W,H=700,900
def edge(n,amp): 
    v=0; o=[]
    for i in range(n): v=v*.82+random.uniform(-amp,amp); o.append(v)
    return o
t,b_,l,r=edge(90,5),edge(90,5),edge(110,5),edge(110,5); m=22
pts=[(m+i*(W-2*m)/89,m+t[i]) for i in range(90)]+[(W-m+r[i],m+i*(H-2*m)/109) for i in range(110)]+[(W-m-i*(W-2*m)/89,H-m+b_[i]) for i in range(90)]+[(m+l[i],H-m-i*(H-2*m)/109) for i in range(110)]
open('assets/lib/img/thu/mask-xe.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" preserveAspectRatio="none"><path d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z"/></svg>')
