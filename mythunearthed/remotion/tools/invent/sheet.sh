#!/bin/bash
# sheet.sh ENTRY OUT.jpg SCALE COLS f1 f2 ... : contact sheet of any frames of an "invent" clip (ENTRY = path under src/videos/invent; NOBUNDLE=1 reuses the bundle; CC = tabs)
E=$1; O=$2; SC=$3; C=$4; shift 4; T=$(echo $E | tr '/.' '__'); S=/tmp/claude-0/s/673309961611/scratchpad/invent/$T; mkdir -p $S; cd /home/user/dnevnik/mythunearthed/remotion; N=$#; L=$(IFS=,; echo "$*")
[ -z "$NOBUNDLE" ] && { npx remotion bundle src/videos/invent/$E --out-dir $S/bundle > $S/bundle.log 2>&1 || { tail -20 $S/bundle.log; exit 1; }; }
rm -rf $S/sq; npx remotion render $S/bundle GateShort $S/sq --sequence --image-format=jpeg --jpeg-quality=90 --frames=0-$((N-1)) --props="{\"pick\":[$L]}" --scale=$SC --concurrency=${CC:-3} --gl=swangle --browser-executable=/usr/bin/google-chrome --timeout=120000 --log=error 2>&1 | tail -15
python3 -I - $O $C "$L" $S <<'PY'
import sys,glob
from PIL import Image,ImageDraw
F=sorted(glob.glob(sys.argv[4]+'/sq/*.jp*g')); I=[Image.open(f) for f in F]; n=sys.argv[3].split(','); c=int(sys.argv[2]); w,h=I[0].size; o=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for i,m in enumerate(I): ImageDraw.Draw(m).text((6,h-16),n[i],fill=(255,255,0)); o.paste(m,((i%c)*w,(i//c)*h))
o.save(sys.argv[1],quality=88); print(len(I),o.size)
PY
