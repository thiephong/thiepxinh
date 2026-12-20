import cv2, numpy as np, sys
from scipy import ndimage as ndi
def run(src, dst, cmax, vmin):
    im = cv2.imread(src, cv2.IMREAD_COLOR)
    v = im.max(2).astype(int); chroma = v - im.min(2).astype(int)
    cand = (chroma <= cmax) & (v >= vmin)
    lab, n = ndi.label(cand)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    fg = ndi.binary_opening(~bg, iterations=2)
    lab2, n2 = ndi.label(fg); sizes = ndi.sum(fg, lab2, range(1, n2 + 1))
    big = max(sizes); keep = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > big * 0.002])
    a = cv2.GaussianBlur((keep * 255).astype(np.uint8), (3, 3), 0)
    out = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA); out[..., 3] = a
    er = cv2.erode(a, np.ones((3, 3), np.uint8), iterations=2); m = (er < 128) & (a > 0)
    inner = cv2.inpaint(im, m.astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA); out[m, :3] = inner[m]
    cv2.imwrite(dst, out)
for s, cm, vm in [("decorations_romantic-pink-bow", 9, 150), ("decorations_romantic-pink-gift", 8, 150)]:
    run(f"/tmp/rp/{s}.png", f"/tmp/rpw/{s}.png", cm, vm); print("ok", s)
