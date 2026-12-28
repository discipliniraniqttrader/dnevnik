# burn_thumb.py : thumbnail 1280x720 + vertical cover from the clean frames of burn_thumb.sh (order: worried kid, angry kid, statue, wave)
from PIL import Image, ImageDraw, ImageFont
import os
S = '/tmp/claude-0/s/673309961611/scratchpad/burn/'; Z = '/home/user/zenit/'; O = Z + 'topics/rbx_burned_food/out/upload/'; os.makedirs(O, exist_ok=True)
F = lambda s: ImageFont.truetype(Z + 'assets/montserrat-black.ttf', s)
def text(d, x, y, t, size, fill, W):
    f = F(size)
    while d.textlength(t, font=f) > W: size -= 4; f = F(size)
    d.text((x - d.textlength(t, font=f) / 2, y), t, font=f, fill=fill, stroke_width=max(6, size // 9), stroke_fill='#0a0618')
I = lambda i: Image.open(S + f'tq/element-{i}.png').convert('RGB'); W, H = 1280, 720
def fit(im, box, w): c = im.crop(box); return c.resize((w, H), Image.LANCZOS)
# left: the fire and the angry town; right: the statue
bg = Image.new('RGB', (W, H)); lw = 700; h = int(1080 * H / lw); bg.paste(fit(I(0), (0, 480, 1080, 480 + h), lw), (0, 0)); rw = W - lw; h2 = int(1000 * H / rw); bg.paste(fit(I(2), (60, 90, 1060, 90 + h2), rw), (lw, 0))
d = ImageDraw.Draw(bg); d.line((lw + 16, -10, lw - 16, H + 10), fill='#ffffff', width=12); text(d, lw / 2, 560, 'I BURNED IT', 104, '#ff5a3a', lw - 50); text(d, lw + rw / 2, 560, 'STATUE?!', 104, '#ffd62e', rw - 50); bg.save(O + 'thumb_rbx_burned_food.jpg', quality=93)
cv = I(0); d = ImageDraw.Draw(cv); text(d, 540, 150, 'I BURNED', 170, '#ffffff', 960); text(d, 540, 340, 'OUR FOOD', 170, '#ff5a3a', 960); cv.save(O + 'cover_rbx_burned_food.jpg', quality=93)
o = Image.new('RGB', (1685, 720)); o.paste(bg, (0, 0)); o.paste(cv.resize((405, 720)), (1280, 0)); o.save(S + 'th.jpg')
