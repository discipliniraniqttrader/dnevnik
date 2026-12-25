#!/bin/bash
# stills.sh OUT SCALE f1 f2 ... -> one sheet (4 columns); one bundle, one image sequence per frame, two at a time
S=/tmp/claude-0/s/673309961611/scratchpad/hero; O=$1; SC=$2; shift 2; rm -rf $S/st; mkdir -p $S/st
cd /home/user/zenit/remotion
printf '%s\n' "$@" | xargs -P2 -I{} sh -c 'npx remotion still '$S'/bundle LeanToHero '$S'/st/$(printf %04d {}).jpg --frame={} --gl=swangle --browser-executable=/usr/bin/google-chrome --scale='$SC' --image-format=jpeg --timeout=120000 >'$S'/st/{}.log 2>&1 || tail -5 '$S'/st/{}.log'
python3 - $O <<'PY'
import sys,glob
from PIL import Image,ImageDraw
F=sorted(glob.glob('/tmp/claude-0/s/673309961611/scratchpad/hero/st/*.jpg')); I=[Image.open(f) for f in F]
w,h=I[0].size; c=4; r=-(-len(I)//c); o=Image.new('RGB',(w*c,h*r))
for i,(f,m) in enumerate(zip(F,I)):
    ImageDraw.Draw(m).text((6,6),f[-8:-4],fill=(255,255,0)); o.paste(m,((i%c)*w,(i//c)*h))
o.save(sys.argv[1],quality=88)
PY
