# Builds the thumbnail and channel art from clean (caption-free) renderer stills.
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S, O = sys.argv[1], sys.argv[2]
F = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
face, gem, pit = (Image.open(f"{S}/c{n}.png").convert("RGB") for n in (5, 2265, 1730))
def font(sz): return ImageFont.truetype(F, sz)
def text(d, xy, s, sz, fill="#ffffff", stroke="#111111", anchor="la"):
    d.text(xy, s, font=font(sz), fill=fill, stroke_width=max(4, sz // 9), stroke_fill=stroke, anchor=anchor)
def cover(im, w, h, cy=0.5):
    r = max(w / im.width, h / im.height); im = im.resize((int(im.width * r), int(im.height * r)), Image.LANCZOS)
    x = (im.width - w) // 2; y = int((im.height - h) * cy); return im.crop((x, y, x + w, y + h))
def masked(im, sz, shape="round"):
    im = im.resize((sz, sz), Image.LANCZOS); m = Image.new("L", (sz, sz), 0); d = ImageDraw.Draw(m)
    (d.ellipse if shape == "circle" else d.rounded_rectangle)((0, 0, sz - 1, sz - 1), fill=255, **({} if shape == "circle" else {"radius": sz // 8})); return im, m
def glow(base, box, col, r):
    g = Image.new("RGBA", base.size, (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse(box, fill=col); base.alpha_composite(g.filter(ImageFilter.GaussianBlur(r)))
face_c = face.crop((150, 330, 950, 1130)); gem_c = gem.crop((260, 760, 800, 1300))
def thumb(W, H, vertical=False):
    b = cover(pit, W, H, 0.45).convert("RGBA")
    if vertical:
        fs = int(W * 0.78); fx, fy = (W - fs) // 2, int(H * 0.3); gs = int(W * 0.42); gx, gy = W - gs - 30, fy + fs - gs // 2
    else:
        fs = int(H * 0.86); fx, fy = 30, H - fs - 20; gs = int(H * 0.42); gx, gy = fx + fs - gs // 3, H - gs - 25
    glow(b, (fx - 20, fy - 20, fx + fs + 20, fy + fs + 20), (255, 255, 255, 200), 25)
    im, m = masked(face_c, fs); b.paste(im, (fx, fy), m)
    glow(b, (gx - 40, gy - 40, gx + gs + 40, gy + gs + 40), (255, 80, 200, 230), 35)
    im, m = masked(gem_c, gs, "circle"); b.paste(im, (gx, gy), m)
    d = ImageDraw.Draw(b)
    if vertical:
        text(d, (W // 2, int(H * 0.06)), "1 DIAMOND", int(W * 0.14), "#ff5ccf", anchor="mt"); text(d, (W // 2, int(H * 0.16)), "9,000,000 BALLS", int(W * 0.1), "#ffe14a", anchor="mt")
    else:
        x = int(W * 0.69); text(d, (x, int(H * 0.2)), "1 DIAMOND", int(H * 0.15), "#ff5ccf", anchor="mm"); text(d, (x, int(H * 0.42)), "9,000,000", int(H * 0.17), "#ffe14a", anchor="mm"); text(d, (x, int(H * 0.6)), "BALLS", int(H * 0.17), "#ffe14a", anchor="mm")
    return b.convert("RGB")
thumb(1280, 720).save(f"{O}/thumbnail_1280x720.jpg", quality=92)
thumb(1080, 1920, True).save(f"{O}/thumbnail_1080x1920.jpg", quality=92)
# avatar 800x800: blocky face + BS badge
a = Image.new("RGBA", (800, 800), "#3aa0ff"); ImageDraw.Draw(a).ellipse((20, 20, 780, 780), fill="#ffd23f")
im, m = masked(face_c, 600, "circle"); a.paste(im, (100, 80), m)
d = ImageDraw.Draw(a); d.rounded_rectangle((470, 540, 770, 760), radius=40, fill="#ff3d7f", outline="#111", width=10); text(d, (620, 650), "BS", 150, "#ffffff", anchor="mm")
a.convert("RGB").save(f"{O}/avatar_800x800.png")
# banner 2560x1440, text inside the centred 1546x423 safe area
bn = cover(pit, 2560, 1440, 0.35).convert("RGBA"); ov = Image.new("RGBA", bn.size, (0, 0, 0, 0))
ImageDraw.Draw(ov).rounded_rectangle((507, 508, 2053, 931), radius=60, fill=(20, 30, 80, 150)); bn.alpha_composite(ov)
d = ImageDraw.Draw(bn); text(d, (1280, 680), "BLOX STORIES", 190, "#ffe14a", anchor="mm"); text(d, (1280, 850), "IN THIS TOWN...", 80, "#ffffff", anchor="mm")
bn.convert("RGB").save(f"{O}/banner_2560x1440.jpg", quality=92)
