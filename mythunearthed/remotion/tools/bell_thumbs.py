# bell_thumbs.py : 1280x720 thumbnails + vertical covers of hr_bell_rock, rbx_silent_bell and body_floaters from the clean frames of bell_thumbs.sh
from PIL import Image, ImageDraw, ImageFont
import os
S = '/tmp/claude-0/s/673309961611/scratchpad/'; Z = '/home/user/zenit/'; W, H = 1280, 720; YE = '#ffd62e'
F = lambda s: ImageFont.truetype(Z + 'assets/montserrat-black.ttf', s)
def text(d, x, y, t, size, fill, w):
    while d.textlength(t, font=F(size)) > w: size -= 4
    f = F(size); d.text((x - d.textlength(t, font=f) / 2, y), t, font=f, fill=fill, stroke_width=max(6, size // 9), stroke_fill='#0a0618')
def make(slug, sub, a, b, cover, words, ink):
    O = Z + f'topics/{slug}/out/upload/'; os.makedirs(O, exist_ok=True); I = lambda i: Image.open(S + f'{sub}/tq/element-{i}.png').convert('RGB'); bg = Image.new('RGB', (W, H))
    for k, (i, y0, x0, x1) in enumerate((a, b)): w = W // 2; h = int((x1 - x0) * H / w); bg.paste(I(i).crop((x0, y0, x1, y0 + h)).resize((w, H), Image.LANCZOS), (k * w, 0))
    d = ImageDraw.Draw(bg); d.line((W / 2 + 14, -10, W / 2 - 14, H + 10), fill='#ffffff', width=12); [text(d, W * (.25 + .5 * k), 575, words[k], 100, ink[k], 590) for k in (0, 1)]; bg.save(O + f'thumb_{slug}.jpg', quality=93)
    i, y = cover; cv = I(i); d = ImageDraw.Draw(cv); [text(d, 540, y + 170 * k, words[k], 150, ink[k], 980) for k in (0, 1)]; cv.save(O + f'cover_{slug}.jpg', quality=93); return bg, cv
J = [('hr_bell_rock', 'hbell', (0, 420, 40, 1040), (1, 420, 180, 1080), (0, 130), ('WHY ARE THEY', 'IN THE SEA?'), ('#ffffff', YE)), ('rbx_silent_bell', 'sbell', (0, 820, 40, 560), (0, 440, 540, 1060), (0, 60), ('WHO IS', 'THE THIEF?'), ('#ffffff', YE)), ('body_floaters', 'floaters', (0, 430, 60, 1060), (1, 640, 190, 890), (0, 130), ('SEE THIS', 'WORM?'), ('#ffffff', YE))]
o = Image.new('RGB', (1685, 720 * len(J)))
for n, a in enumerate(J): r = make(*a); o.paste(r[0], (0, 720 * n)); o.paste(r[1].resize((405, 720)), (1280, 720 * n))
o.resize((o.width // 2, o.height // 2)).save(S + 'th2.jpg')
