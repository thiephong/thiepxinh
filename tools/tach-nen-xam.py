# Tách nền xám trơn của ảnh ChatGPT thành PNG trong suốt (khử viền xám, khoét mảng nền kín). Sửa đường dẫn /tmp/br* trước khi chạy.
import cv2, numpy as np, sys, glob, os
from scipy import ndimage as ndi
def run(src, dst):
    im = cv2.imread(src).astype(np.float32); h, w = im.shape[:2]
    border = np.concatenate([im[:8].reshape(-1,3), im[-8:].reshape(-1,3), im[:, :8].reshape(-1,3), im[:, -8:].reshape(-1,3)])
    bg = np.median(border, 0)
    d = np.sqrt(((im - bg) ** 2).sum(2))
    # vùng nền: gần màu nền, nối với mép ảnh
    near = d < 16
    lab, n = ndi.label(near); bset = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.isin(lab, list(bset))
    fg = ~bgm
    fg = ndi.binary_opening(fg, iterations=1)
    lab2, n2 = ndi.label(fg); sizes = ndi.sum(fg, lab2, range(1, n2 + 1)); big = sizes.max()
    fg = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > big * 0.0015])
    # khoét mảng nền kẹt bên trong (không nối mép): gần màu nền và phẳng
    g = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    mu = cv2.blur(g, (5, 5)); sd = np.sqrt(np.maximum(cv2.blur(g * g, (5, 5)) - mu * mu, 0))
    hole = (d < 11) & (sd < 6) & fg
    lh, nh = ndi.label(hole); hs = ndi.sum(hole, lh, range(1, nh + 1))
    minsz = 1500 if 'icons' in src else 60
    fg = fg & ~np.isin(lh, [i + 1 for i, s in enumerate(hs) if s > minsz])
    fg = ndi.binary_opening(fg, iterations=1)
    # viền mềm: alpha theo khoảng cách màu ở dải 3px quanh mép
    band = ndi.binary_dilation(fg, iterations=2) & ~ndi.binary_erosion(fg, iterations=2)
    a = fg.astype(np.float32)
    soft = np.clip((d - 10) / 34, 0, 1)
    a[band] = np.maximum(a[band] * 0, soft[band]) * ndi.binary_dilation(fg, iterations=2)[band]
    a = cv2.GaussianBlur(a, (3, 3), 0) * ndi.binary_dilation(fg, iterations=2)
    # trừ màu nền khỏi pixel mép (khử viền xám)
    aa = np.clip(a, 0.05, 1)[..., None]
    col = np.where(a[..., None] < 0.98, (im - (1 - aa) * bg) / aa, im)
    out = np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)
    cv2.imwrite(dst, out)
    return bg.round()
names = [os.path.basename(f)[:-4] for f in glob.glob('/tmp/br/*.png') if 'backgrounds' not in f]
for n in sorted(names):
    print(n, run(f'/tmp/br/{n}.png', f'/tmp/brw/{n}.png'))
