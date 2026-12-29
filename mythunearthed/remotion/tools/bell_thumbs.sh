#!/bin/bash
# bell_thumbs.sh : clean full-size frames for the thumbnails of hr_bell_rock, rbx_silent_bell and body_floaters (all bundles must be fresh), then bell_thumbs.py
S=/tmp/claude-0/s/673309961611/scratchpad; cd /home/user/zenit/remotion
r(){ d=$1; c=$2; shift 2; rm -rf $S/$d/tq; npx remotion render $S/$d/bundle $c $S/$d/tq --sequence --image-format=png --frames=0-$(($#-1)) --props="{\"clean\":true,\"pick\":[$(IFS=,; echo "$*")]}" --concurrency=1 --gl=swangle --browser-executable=/usr/bin/google-chrome --timeout=120000 --log=error; }
r hbell BellShort 45 153 & r sbell SilentShort 28 & r floaters FloaterShort 20 112 & wait; python3 tools/bell_thumbs.py
