# thumbs.py SLUG STILL.jpg CROP_Y -> topics/SLUG/out/upload/thumb_SLUG.jpg (1280x720) + cover_SLUG.jpg (1080x1920), text from script.json "thumb"
import json, sys
from PIL import Image, ImageDraw, ImageFont
slug, still, cy = sys.argv[1], sys.argv[2], int(sys.argv[3]); ch = int(sys.argv[4]) if len(sys.argv) > 4 else 608   # band height; > 608 = fit a taller band over a blurred fill
Z = "/home/user/zenit"; L = json.load(open(f"{Z}/topics/{slug}/script.json"))["thumb"]; OUT = f"{Z}/topics/{slug}/out/upload"
F = lambda s: ImageFont.truetype(f"{Z}/assets/montserrat-black.ttf", s)
def text(d, xy, t, size, fill, W):
    f = F(size)
    while d.textlength(t, font=f) > W and size > 30: size -= 4; f = F(size)
    w = d.textlength(t, font=f); d.text((xy[0] - w / 2, xy[1]), t, font=f, fill=fill, stroke_width=max(6, size // 9), stroke_fill="#000000")
im = Image.open(still).convert("RGB")
# horizontal thumbnail: a 16:9 band of the vertical frame, text top + bottom
from PIL import ImageFilter
if ch <= 608: th = im.crop((0, cy, 1080, cy + 608)).resize((1280, 720), Image.LANCZOS)
else:
    band = im.crop((0, cy, 1080, cy + ch)); w = round(1080 * 720 / ch); th = band.resize((1280, round(ch * 1280 / 1080)), Image.LANCZOS).crop((0, 0, 1280, 720)).filter(ImageFilter.GaussianBlur(18))
    th.paste(band.resize((w, 720), Image.LANCZOS), ((1280 - w) // 2, 0))
d = ImageDraw.Draw(th)
text(d, (640, 24), L[0], 120, "#ffffff", 1200); text(d, (640, 560), L[1], 128, "#ffd21e", 1200)
th.save(f"{OUT}/thumb_{slug}.jpg", quality=92)
# vertical cover: the full frame, text over the caption band
cv = im.copy(); d = ImageDraw.Draw(cv); d.rectangle((0, 1180, 1080, 1560), fill=(0, 0, 0)); cv = Image.blend(im, cv, 0.8); d = ImageDraw.Draw(cv)
text(d, (540, 1210), L[0], 120, "#ffffff", 1000); text(d, (540, 1370), L[1], 132, "#ffd21e", 1000)
cv.save(f"{OUT}/cover_{slug}.jpg", quality=92); print("ok", slug, th.size, cv.size)
