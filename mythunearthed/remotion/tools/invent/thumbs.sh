#!/bin/bash
# thumbs.sh DIR SLUG F1 F2 "WORDS A" "WORDS B" X0 X1 Y : two clean full-size frames -> 1280x720 thumbnail + vertical cover in topics/SLUG/out/upload (halves are cut at X0 / X1, from Y, 1000 px wide)
d=$1; s=$2; Q=/tmp/claude-0/s/673309961611/scratchpad/invent/th_$d; cd /home/user/dnevnik/mythunearthed/remotion; rm -rf $Q; mkdir -p $Q
npx remotion bundle src/videos/invent/$d/entry.tsx --out-dir $Q/b > $Q/b.log 2>&1 || exit 1
npx remotion render $Q/b GateShort $Q/f --sequence --image-format=png --frames=0-1 --props="{\"clean\":true,\"pick\":[$3,$4]}" --concurrency=1 --gl=swangle --browser-executable=/usr/bin/google-chrome --timeout=120000 --log=error
python3 - "$s" "$Q" "$5" "$6" "${7:-40}" "${8:-40}" "${9:-60}" <<'P'
import sys, os
from PIL import Image, ImageDraw, ImageFont
s, Q, A, B, x0, x1, y = sys.argv[1:8]; x0, x1, y = int(x0), int(x1), int(y); Z = '/home/user/dnevnik/mythunearthed/'; W, H = 1280, 720; words = (A, B); ink = ('#ffffff', '#ffd62e')
F = lambda k: ImageFont.truetype(Z + 'assets/montserrat-black.ttf', k)
def text(d, x, y, t, size, fill, w):
    while d.textlength(t, font=F(size)) > w: size -= 4
    f = F(size); d.text((x - d.textlength(t, font=f) / 2, y), t, font=f, fill=fill, stroke_width=max(6, size // 9), stroke_fill='#0a0618')
fs = sorted(os.listdir(Q + '/f')); I = [Image.open(f'{Q}/f/{q}').convert('RGB') for q in fs]; bg = Image.new('RGB', (W, H))
for k, x in enumerate((x0, x1)): w = 1000; bg.paste(I[k].crop((x, y, x + w, y + int(w * 720 / 640))).resize((640, 720), Image.LANCZOS), (k * 640, 0))
d = ImageDraw.Draw(bg); d.line((W / 2 + 14, -10, W / 2 - 14, H + 10), fill='#ffffff', width=12); [text(d, W * (.25 + .5 * k), 575, words[k], 100, ink[k], 590) for k in (0, 1)]
O = Z + f'topics/{s}/out/upload/'; os.makedirs(O, exist_ok=True); bg.save(O + f'thumb_{s}.jpg', quality=93); cv = I[0].copy(); d = ImageDraw.Draw(cv); [text(d, 540, 130 + 170 * k, words[k], 150, ink[k], 980) for k in (0, 1)]; cv.save(O + f'cover_{s}.jpg', quality=93); print(O, bg.size)
P
