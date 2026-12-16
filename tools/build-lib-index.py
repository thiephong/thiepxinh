"""Tạo assets/lib/img/index.json: danh mục ảnh thư viện cho trình thiết kế (nhóm → [{n: tên, w, h}]).
Chạy lại mỗi khi thêm ảnh: python3 tools/build-lib-index.py"""
import json, os
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), "..", "assets", "lib", "img")
LABEL = {"backgrounds": "Nền", "textures": "Texture", "flowers": "Hoa", "dried-flowers": "Hoa khô", "decorations": "Phụ kiện",
         "frames": "Khung", "illustrations": "Minh hoạ", "hoa-kho-nau": "Bộ hoa khô nâu", "green-love": "Bộ Green Love"}
out = {}
for g in sorted(os.listdir(ROOT)):
    d = os.path.join(ROOT, g)
    if not os.path.isdir(d): continue
    items = []
    for f in sorted(os.listdir(d)):
        if not f.endswith(".webp"): continue
        with Image.open(os.path.join(d, f)) as im: items.append({"n": f[:-5], "w": im.width, "h": im.height})
    if items: out[g] = {"label": LABEL.get(g, g), "items": items}
json.dump(out, open(os.path.join(ROOT, "index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print({g: len(v["items"]) for g, v in out.items()})
