# shadow_thumb.py : thumbnail 1280x720 + vertical cover from the caption-free frames made by shadow_thumb.sh (order: hero and night eyes, raised hand, smirk)
from PIL import Image, ImageDraw, ImageFont
S = '/tmp/claude-0/s/673309961611/scratchpad/shadow/'; Z = '/home/user/zenit/'; O = Z + 'topics/rbx_night_shadow/out/upload/'
F = lambda s: ImageFont.truetype(Z + 'assets/montserrat-black.ttf', s)
def text(d, x, y, t, size, fill, W):
    f = F(size)
    while d.textlength(t, font=f) > W: size -= 4; f = F(size)
    d.text((x - d.textlength(t, font=f) / 2, y), t, font=f, fill=fill, stroke_width=max(6, size // 9), stroke_fill='#0a0618')
a = Image.open(S + 'tq/element-0.png').convert('RGB'); W, H = 1280, 720
th = a.crop((0, 90, 1080, 90 + 1080 * 9 // 16 + 480)); k = H / th.height; th = th.resize((int(th.width * k), H), Image.LANCZOS)
bg = a.crop((0, 0, 1080, 607)).resize((W, H), Image.LANCZOS).point(lambda v: int(v * .55)); from PIL import ImageFilter; bg = bg.filter(ImageFilter.GaussianBlur(26)); m = Image.new('L', th.size, 255); dm = ImageDraw.Draw(m)
for i in range(70): dm.line((i, 0, i, H), fill=int(i * 3.64)); dm.line((th.width - 1 - i, 0, th.width - 1 - i, H), fill=int(i * 3.64))
x0 = W - th.width + 20; bg.paste(th, (x0, 0), m); d = ImageDraw.Draw(bg); c = x0 / 2 + 18; text(d, c, 170, 'NO SHADOW', 170, '#ffffff', x0 + 10); text(d, c, 340, 'NO POWER?', 170, '#ffd62e', x0 + 10); bg.save(O + 'thumb_rbx_night_shadow.jpg', quality=93)
cv = Image.open(S + 'tq/element-1.png').convert('RGB'); d = ImageDraw.Draw(cv); text(d, 540, 1330, 'NO SHADOW.', 150, '#ffffff', 960); text(d, 540, 1490, 'NO POWER?', 150, '#ffd62e', 960); cv.save(O + 'cover_rbx_night_shadow.jpg', quality=93)
o = Image.new('RGB', (1685, 720)); o.paste(bg, (0, 0)); o.paste(cv.resize((405, 720)), (1280, 0)); o.save(S + 'th.jpg')
