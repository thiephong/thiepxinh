# Vẽ bộ hoạ tiết Art Deco (SVG) cho mẫu Dạ Kim. Chạy từ thư mục gốc repo.
import math
D='assets/lib/img/da-kim/'
G='<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeec2"/><stop offset=".28" stop-color="#c99a4b"/><stop offset=".5" stop-color="#f6e2a8"/><stop offset=".74" stop-color="#a9772f"/><stop offset="1" stop-color="#f0d694"/></linearGradient><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a2c"/><stop offset="1" stop-color="#060d18"/></linearGradient></defs>'
def out(n,w,h,b): open(D+n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{G.replace(chr(120)+chr(50)+chr(61)+chr(34)+"1"+chr(34)+" y2="+chr(34)+"1"+chr(34), f"x2={chr(34)}{w}{chr(34)} y2={chr(34)}{h}{chr(34)} gradientUnits={chr(34)}userSpaceOnUse{chr(34)}")}{b}</svg>')
P=lambda d,sw=1.5,f='none',o=1:f'<path d="{d}" fill="{f}" stroke="url(#g)" stroke-width="{sw}" opacity="{o}"/>'
def fan(cx,cy,r,n=9,a0=180,a1=360,rings=(.36,.68,1),sw=1.4):
    b=''
    for q in rings:
        x0,y0=cx+r*q*math.cos(math.radians(a0)),cy+r*q*math.sin(math.radians(a0)); x1,y1=cx+r*q*math.cos(math.radians(a1)),cy+r*q*math.sin(math.radians(a1))
        b+=P(f'M{x0:.1f} {y0:.1f}A{r*q:.1f} {r*q:.1f} 0 0 1 {x1:.1f} {y1:.1f}',sw)
    for i in range(n+1):
        a=math.radians(a0+(a1-a0)*i/n); b+=P(f'M{cx+r*rings[0]*math.cos(a):.1f} {cy+r*rings[0]*math.sin(a):.1f}L{cx+r*math.cos(a):.1f} {cy+r*math.sin(a):.1f}',sw*.8)
    return b
def notch(w,h,m,c):  # khung góc khuyết lõm
    return f'M{m+c} {m}H{w-m-c}A{c} {c} 0 0 0 {w-m} {m+c}V{h-m-c}A{c} {c} 0 0 0 {w-m-c} {h-m}H{m+c}A{c} {c} 0 0 0 {m} {h-m-c}V{m+c}A{c} {c} 0 0 0 {m+c} {m}Z'
def frame(n,w,h,c=26,fill='#fbf3e0'):
    b=P(notch(w,h,3,c),2.4,fill)+P(notch(w,h,10,c),1)
    for x,y,sx,sy in ((3,3,1,1),(w-3,3,-1,1),(3,h-3,1,-1),(w-3,h-3,-1,-1)):
        b+=f'<circle cx="{x+sx*7}" cy="{y+sy*7}" r="3.4" fill="url(#g)"/>'+P(f'M{x+sx*c*.98:.1f} {y+sy*2}A{c} {c} 0 0 {1 if sx*sy<0 else 0} {x+sx*2} {y+sy*c*.98:.1f}',0)
    out(n,w,h,b)
frame('the-cao',190,250,22); frame('the-ngang',398,190,24); frame('the-lon',390,470,30); frame('khung-anh',340,420,28,'none'); frame('khung-nho',218,280,24,'none'); frame('khung-doi',390,156,22,'none'); frame('khung-toi',390,560,30,'#0b1626'); frame('khung-ngang',382,174,22,'none'); frame('the-rsvp',362,370,28)
# tấm biển khách mời
w,h=300,64; out('bien',w,h,P(f'M24 3H{w-24}L{w-14} 14H{w-6}V{h-14}H{w-14}L{w-24} {h-3}H24L14 {h-14}H6V14H14Z',2,'#fbf3e0')+P(f'M30 10H{w-30}L{w-20} 20V{h-20}L{w-30} {h-10}H30L20 {h-20}V20Z',.9))
# hoạ tiết ngăn
w,h=300,40; b=P(f'M0 30H118M182 30H{w}',1.2)+P(f'M30 34H122M178 34H{w-30}',.7)+fan(150,34,28,8)+''.join(f'<circle cx="{x}" cy="30" r="2.6" fill="url(#g)"/>' for x in (112,188)); out('ngan',w,h,b)
# quạt lớn đỉnh trang
out('quat',300,150,fan(150,148,146,14,rings=(.2,.42,.64,.82,1),sw=1.6))
# tia sáng toả (nền sau cửa)
b=''.join(f'<path d="M215 620L{215+900*math.cos(math.radians(a)):.0f} {620+900*math.sin(math.radians(a)):.0f}L{215+900*math.cos(math.radians(a+4)):.0f} {620+900*math.sin(math.radians(a+4)):.0f}Z" fill="url(#g)" opacity="{.16 if i%2 else .3}"/>' for i,a in enumerate(range(0,360,9))); out('tia',430,932,b)
# cánh cửa trái 215x932
def door():
    w,h=215,932; b=f'<rect width="{w}" height="{h}" fill="url(#n)"/>'
    b+=P(f'M8 8H{w-6}V{h-8}H8Z',2.4)+P(f'M16 16H{w-14}V{h-16}H16Z',1)
    # quạt xếp tầng tâm mép phải (hai cánh ghép thành hình tròn)
    cx,cy=w,400
    for r in (74,92,132,176,196): b+=P(f'M{cx} {cy-r}A{r} {r} 0 0 0 {cx} {cy+r}',2 if r in(74,196) else 1.2)
    for i in range(13):
        a=math.radians(90+180*i/12); b+=P(f'M{cx+92*math.cos(a):.1f} {cy+92*math.sin(a):.1f}L{cx+176*math.cos(a):.1f} {cy+176*math.sin(a):.1f}',1.1)
    # thanh dọc bậc thang trên/dưới
    for i,x in enumerate(range(34,w-10,22)):
        t=16+18*(i%5); b+=P(f'M{x} 16V{120+ i*9}',1.2)+f'<path d="M{x-4} {120+i*9}L{x} {112+i*9}L{x+4} {120+i*9}L{x} {128+i*9}Z" fill="url(#g)"/>'
        b+=P(f'M{x} {h-16}V{h-120-i*9}',1.2)+f'<path d="M{x-4} {h-120-i*9}L{x} {h-128-i*9}L{x+4} {h-120-i*9}L{x} {h-112-i*9}Z" fill="url(#g)"/>'
    b+=fan(8,h/2+190,70,5,-90,90,rings=(.4,.7,1))
    out('canh-cua',w,h,b)
door()
# cổng ôm ảnh: 430x560, lòng cổng trống (vòm bậc)
w,h=430,560; inner='M95 548V176C95 96 150 52 215 52S335 96 335 176V548'
b=P(inner,3)+P('M86 548V176C86 88 146 42 215 42S344 88 344 176V548',1)
for s in (1,-1):
    X=lambda x:(x if s>0 else w-x)
    b+=P(f'M{X(14)} 548V150H{X(78)}V548',2)+P(f'M{X(22)} 540V158H{X(70)}V540',.9)
    for k,x in enumerate((34,46,58)): b+=P(f'M{X(x)} 540V{250+k*26}',1)+f'<path d="M{X(x)} {236+k*26}l4 8-4 8-4-8Z" fill="url(#g)"/>'
    for r in (20,38,56): b+=P(f'M{X(22)} {158+r}A{r} {r} 0 0 {0 if s>0 else 1} {X(22+min(r,48))} {158+ (0 if r<=48 else 28)}',1)
b+=fan(215,42,40,8)+P('M6 548H424',3)+P('M6 555H424',1); out('cong',w,h,b)
# huy hiệu tròn
b=''.join(P(f'M{60+r} 60A{r} {r} 0 1 1 {60-r} 60A{r} {r} 0 1 1 {60+r} 60',s,'#0b1626' if r==56 else 'none') for r,s in((56,2.6),(49,1),(44,1)))
b+=''.join(P(f'M{60+49*math.cos(a):.1f} {60+49*math.sin(a):.1f}L{60+56*math.cos(a):.1f} {60+56*math.sin(a):.1f}',1) for a in [math.radians(i*15) for i in range(24)]); out('huy-hieu',120,120,b)
# nền chấm quạt lặp
b='<g opacity=".13">'+fan(40,46,38,6)+fan(0,86,38,6)+fan(80,86,38,6)+'</g>'; out('nen',80,80,b)
# thanh dọc lịch trình
out('thanh',12,300,P('M6 0V300',1.2)+''.join(f'<path d="M6 {y-6}L11 {y}L6 {y+6}L1 {y}Z" fill="url(#g)"/>' for y in (6,294)))
