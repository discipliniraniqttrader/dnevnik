# sheet.py OUT.jpg COLS img1 [img2 ...] -> a contact sheet; each tile labelled with its frame number (from the file name)
import sys, re
from PIL import Image, ImageDraw
out, cols, imgs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(p).convert("RGB") for p in imgs]; w, h = ims[0].size
S = Image.new("RGB", (cols * w, ((len(ims) + cols - 1) // cols) * h), "black"); d = ImageDraw.Draw(S)
for i, (p, im) in enumerate(zip(imgs, ims)):
    x, y = (i % cols) * w, (i // cols) * h; S.paste(im.resize((w, h)), (x, y))
    t = "f" + (re.findall(r"(\d+)\.jpg$", p) or ["?"])[0]; d.rectangle([x, y, x + 8 * len(t) + 8, y + 16], fill="black"); d.text((x + 4, y + 2), t, fill="yellow")
S.save(out, quality=88); print("sheet", out, S.size)
