"""Phong bì đầu trang chủ: đổi ảnh phong bì cam (thu/env-open) sang xanh ô liu, dấu sáp vàng, rồi tách lớp trước để tấm thiệp nằm trong lòng phong bì.
Chạy từ thư mục gốc repo -> assets/img-trang-chu/{pb-sau,pb-truoc}.webp"""
import os, cv2, numpy as np
from PIL import Image
im = np.array(Image.open('assets/lib/img/thu/env-open.webp').convert('RGBA')); H, W = im.shape[:2]; al = im[..., 3]
lab = cv2.cvtColor((im[..., :3] / 255).astype(np.float32), cv2.COLOR_RGB2LAB); L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
yy, xx = np.mgrid[:H, :W]
def mem(m, s): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
# lá và hoa khô: ít đỏ hơn giấy cam
vung = (xx > 360) & (xx < 550) & (yy > 415) & (yy < 612)
la = mem(np.clip((25 - a) / 9, 0, 1) * vung, .6)
# dấu sáp: đường viền lượn, tìm bằng GrabCut quanh vị trí đã biết
g = np.full((H, W), cv2.GC_BGD, np.uint8); cv2.circle(g, (367, 642), 90, cv2.GC_PR_BGD, -1); cv2.circle(g, (367, 642), 82, cv2.GC_PR_FGD, -1); cv2.circle(g, (367, 642), 68, cv2.GC_FGD, -1)
cv2.grabCut(im[..., 2::-1].copy(), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
s = ((g == 1) | (g == 3)).astype(np.uint8); s = cv2.morphologyEx(cv2.morphologyEx(s, cv2.MORPH_OPEN, np.ones((9, 9))), cv2.MORPH_CLOSE, np.ones((9, 9))); sap = mem(s, .9)
def ve(L, a, b): return cv2.cvtColor(np.dstack([np.clip(L, 0, 100), a, b]).astype(np.float32), cv2.COLOR_LAB2RGB)
Lg = np.median(L[600:800, 40:200]); giay = ve(40 + (L - Lg) * .92, -7 + (a - np.median(a)) * .12, 21 + (b - np.median(b)) * .25)
vang = ve(L * 1.12 + 12, a * .22 + 1, b * .92 + 6)
rgb = giay * (1 - sap[..., None]) + vang * sap[..., None]
rgb = rgb * (1 - la[..., None]) + ve(L * 1.05 + 4, a * .35, b * .85) * la[..., None]
rgb = np.clip(rgb * 255, 0, 255).astype(np.uint8)
# thân trước: hai cánh bên và cánh dưới
ps = [(0, 357), (22, 361), (46, 372), (80, 402), (253, 566), (300, 606), (440, 606), (510, 566), (690, 400), (722, 370), (742, 360), (760, 355), (760, H), (0, H)]
k = np.zeros((H * 4, W * 4), np.uint8); cv2.fillPoly(k, [np.int32(np.array(ps) * 4)], 255, cv2.LINE_AA); k = cv2.resize(k, (W, H), interpolation=cv2.INTER_AREA) / 255
chan = mem((xx > 372) & (xx < 446) & (yy > 566) & (yy < 615), 2)   # chân lá sát dấu sáp
truoc = np.maximum(np.maximum(np.maximum(k, sap), la), chan) * al
os.makedirs('assets/img-trang-chu', exist_ok=True)
for n, A in (('pb-sau', al), ('pb-truoc', truoc)): Image.fromarray(np.dstack([rgb, A.astype(np.uint8)])).save(f'assets/img-trang-chu/{n}.webp', quality=88, method=6)
